import * as z from "zod";
import { AI_LIMITS } from "@/config/ai-limits";
import { AiRefusedError, aiConfigured, originalOnly, refineCv } from "@/lib/ai/refine";
import { TOO_MANY_MESSAGE, startCvSession, takeAiCall } from "@/lib/cv/ai-limits";
import { CvSchema, LIMITS } from "@/lib/cv/schema";
import { jsonError } from "@/lib/rate-limit";
import { guard } from "@/lib/cv/api";

const Body = z.union([
  z.object({ text: z.string().trim().min(40).max(LIMITS.aiText) }),
  z.object({ cv: CvSchema }),
]);

/**
 * POST { text } (from an upload) or { cv } (from the guided form). Returns the CV plus suggested wording.
 * If the AI fails or declines, returns the person's own CV with mode "failed" so they can edit it themselves.
 * Starts a new CV session (httpOnly cookie) with a fresh set of AI edits; counts toward the per-IP AI cap.
 */
export async function POST(req: Request) {
  const g = guard(req, "refine", 8, 5);
  if (g.error) return g.error;

  const parsed = Body.safeParse(await req.json().catch(() => null));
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
