import { Resend } from "resend";
import { contactErrors, contactSchema } from "@/lib/contact-schema";
import { autoReplyEmail, enquiryEmail } from "@/lib/contact-email";
import { clientIp, jsonError, rateLimit } from "@/lib/rate-limit";

/** Requests bigger than this are refused. */
const MAX_BYTES = 10 * 1024;
/** A person needs longer than this to fill in the form. */
const MIN_FILL_MS = 3000;
/** Emails allowed per IP address per hour. */
const PER_HOUR = 5;

/**
 * Contact form: checks the message and emails it to the business with Resend.
 * Nothing is stored. Message text and email addresses are never logged.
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

  // Honeypot: people never see this field. Pretend it worked and send nothing.
  if (body.company) return Response.json({ ok: true });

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

  const limit = rateLimit(`contact:${clientIp(req)}`, PER_HOUR, 60 * 60_000);
  if (!limit.ok) {
    return jsonError(429, "rate_limited", "You have sent several messages already. Please try again later.", {
      "Retry-After": String(limit.retryAfter),
    });
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM, CONTACT_AUTOREPLY } = process.env;
  const failed = () => jsonError(502, "send_failed", "We could not send your message. Please try again.");
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM) {
    console.error("contact email failed: not_configured");
    return failed();
  }

  const enquiry = parsed.data;
  const resend = new Resend(RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: CONTACT_FROM,
    to: CONTACT_TO_EMAIL,
    replyTo: enquiry.email,
    ...enquiryEmail(enquiry, new Date()),
  });
  if (error) {
    console.error("contact email failed:", error.name);
    return failed();
  }

  if (CONTACT_AUTOREPLY === "true") {
    // The enquiry has arrived, so a failed confirmation does not fail the request.
    const reply = await resend.emails.send({ from: CONTACT_FROM, to: enquiry.email, replyTo: CONTACT_TO_EMAIL, ...autoReplyEmail() });
    if (reply.error) console.error("contact auto-reply failed:", reply.error.name);
  }

  return Response.json({ ok: true });
}
