import * as z from "zod";
import { AiRefusedError, originalOnly, refineCv } from "@/lib/ai/refine";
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
 */
export async function POST(req: Request) {
  const g = guard(req, "refine", 8, 5);
  if (g.error) return g.error;

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return jsonError(400, "bad_request", `Your CV text is too short or too long (max ${LIMITS.aiText.toLocaleString()} characters).`, g.headers);
  }
  try {
    const result = await refineCv(parsed.data);
    return Response.json(result, { headers: g.headers });
  } catch (err) {
    // Never log CV contents: only the kind of error.
    console.error("cv refine failed:", err instanceof AiRefusedError ? "ai_declined" : err instanceof Error ? err.name : "unknown");
    try {
      return Response.json(originalOnly(parsed.data), { headers: g.headers });
    } catch {
      return jsonError(502, "ai_failed", "We could not read your CV this time. Please try again, or use the guided form.", g.headers);
    }
  }
}
