import * as z from "zod";
import { AI_LIMITS } from "@/config/ai-limits";
import { AiRefusedError, aiConfigured, originalOnly, refineCv } from "@/lib/ai/refine";
import { TOO_MANY_MESSAGE, startCvSession, takeAiCall } from "@/lib/cv/ai-limits";
import { CONSENT_VERSION } from "@/lib/cv/consent";
import { CvSchema, LIMITS } from "@/lib/cv/schema";
import { jsonError } from "@/lib/rate-limit";
import { guard } from "@/lib/cv/api";

/** Room for one AI try and one retry (see lib/ai/provider.ts). */
export const maxDuration = 200;

const Body = z.union([
  z.object({ text: z.string().trim().min(40).max(LIMITS.aiText) }),
  z.object({ cv: CvSchema }),
]);

/** The person ticked the consent box. Checked first, so nothing is read without it. Not stored. */
const Consent = z.object({ consent: z.literal(true), consentVersion: z.literal(CONSENT_VERSION) });
const CONSENT_MESSAGE = "Please tick the box to agree before we improve your CV.";

/**
 * POST { consent: true, consentVersion, text } (from an upload) or { consent: true, consentVersion, cv } (from the guided form).
 * Without consent: 400, and nothing is read. Returns the CV plus suggested wording.
 * If the AI fails or declines, returns the person's own CV with mode "failed" so they can edit it themselves.
 * Starts a new CV session (httpOnly cookie) with a fresh set of AI edits; counts toward the per-IP AI cap.
 */
export async function POST(req: Request) {
  const g = guard(req, "refine", 8, 5);
  if (g.error) return g.error;

  const json: unknown = await req.json().catch(() => null);
  if (!Consent.safeParse(json).success) return jsonError(400, "consent_required", CONSENT_MESSAGE, g.headers);

  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return jsonError(400, "bad_request", `Your CV text is too short or too long (max ${LIMITS.aiText.toLocaleString()} characters).`, g.headers);
  }

  // Per-IP cap on AI calls (refine + edits). Basic mode makes no AI call, so it is not counted.
  if (aiConfigured()) {
    const ip = await takeAiCall(req);
    if (!ip.ok) return jsonError(429, "too_many", TOO_MANY_MESSAGE, { ...g.headers, "Retry-After": String(ip.retryAfter) });
  }

  const session = await startCvSession();
  const headers = new Headers(g.headers);
  headers.append("Set-Cookie", session.cookie);
  const respond = (result: object) => Response.json({ ...result, editsLeft: AI_LIMITS.cv.editsPerSession }, { headers });

  try {
    return respond(await refineCv(parsed.data));
  } catch (err) {
    // Never log CV contents: only the kind of error.
    console.error("cv refine failed:", err instanceof AiRefusedError ? "ai_declined" : err instanceof Error ? err.name : "unknown");
    try {
      return respond(originalOnly(parsed.data));
    } catch {
      return jsonError(502, "ai_failed", "We could not read your CV this time. Please try again, or use the guided form.", g.headers);
    }
  }
}
