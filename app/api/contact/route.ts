import { Resend } from "resend";
import { contactErrors, contactSchema } from "@/lib/contact-schema";
import { autoReplyEmail, enquiryEmail, enquiryReplyTo } from "@/lib/contact-email";
import { autoReplyEnabled, claimAutoReply, limitSubmissions } from "@/lib/contact-limits";
import { clientIp, jsonError } from "@/lib/rate-limit";

/** Requests bigger than this are refused. */
const MAX_BYTES = 10 * 1024;
/** A person needs longer than this to fill in the form. */
const MIN_FILL_MS = 3000;
/** Submissions allowed per IP address in each window. */
const PER_IP = 3;
const IP_WINDOW_SEC = 10 * 60;
/** Automatic replies allowed per email address in each window. */
const REPLY_WINDOW_SEC = 60 * 60;

/**
 * Contact form: checks the message and emails it to the business with Resend,
 * then (if switched on) sends the visitor an automatic reply.
 * The message is not stored. Message text and email addresses are never logged.
 */
export async function POST(req: Request) {
  // Only accept requests from our own pages.
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && URL.parse(origin)?.host !== host) return jsonError(403, "bad_origin", "This request is not allowed.");

  const tooBig = () => jsonError(413, "too_large", "That message is too big.");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return tooBig();
  const raw = await req.text();
  if (Buffer.byteLength(raw) > MAX_BYTES) return tooBig();

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonError(400, "bad_request", "We could not read that request.");
  }

  // Tells the form whether to mention the confirmation email.
  const confirm = autoReplyEnabled();

  // Honeypot: people never see this field. Pretend it worked and send nothing.
  if (body.company) return Response.json({ ok: true, confirm });

  if (typeof body.elapsedMs !== "number" || body.elapsedMs < MIN_FILL_MS) {
    return jsonError(400, "too_fast", "That was quick. Please wait a few seconds and send it again.");
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: { code: "invalid", message: "Please check the highlighted fields.", fields: contactErrors(body) } },
      { status: 400 },
    );
  }

  const limit = await limitSubmissions(clientIp(req), PER_IP, IP_WINDOW_SEC);
  if (!limit.ok) {
    return jsonError(429, "rate_limited", "You have sent several messages already. Please try again later.", {
      "Retry-After": String(limit.retryAfter),
    });
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM } = process.env;
  const failed = () => jsonError(502, "send_failed", "We could not send your message. Please try again.");
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM) {
    console.error("contact email failed: not_configured");
    return failed();
  }

  const enquiry = parsed.data;
  const resend = new Resend(RESEND_API_KEY);
  // 1) The enquiry to the business. Reply-To is the visitor ("Name <email>"), so a reply from Gmail goes to them.
  const sent = await resend.emails
    .send({ from: CONTACT_FROM, to: CONTACT_TO_EMAIL, replyTo: enquiryReplyTo(enquiry), ...enquiryEmail(enquiry, new Date()) })
    .catch((err: unknown) => ({ error: { name: err instanceof Error ? err.name : "unknown" } }));
  if (sent.error) {
    console.error("contact email failed:", sent.error.name);
    return failed(); // no automatic reply when the enquiry did not go
  }

  // 2) The automatic reply, only after the enquiry went, and at most once per address per hour.
  // The enquiry has arrived, so a failure here is logged but never shown to the visitor.
  if (confirm && (await claimAutoReply(enquiry.email, REPLY_WINDOW_SEC))) {
    const reply = await resend.emails
      .send({
        from: CONTACT_FROM,
        to: enquiry.email,
        replyTo: CONTACT_TO_EMAIL, // a reply from the visitor reaches the business
        headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" }, // stop mail loops
        ...autoReplyEmail(enquiry.service, enquiry.name),
      })
      .catch((err: unknown) => ({ error: { name: err instanceof Error ? err.name : "unknown" } }));
    if (reply.error) console.error("contact auto-reply failed:", reply.error.name);
  }

  return Response.json({ ok: true, confirm });
}
