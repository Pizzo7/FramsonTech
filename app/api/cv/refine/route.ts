import * as z from "zod";
import { AiRefusedError, refineCv } from "@/lib/ai/refine";
import { CvSchema, LIMITS } from "@/lib/cv/schema";
import { jsonError } from "@/lib/rate-limit";
import { guard } from "@/lib/cv/api";

const Body = z.union([
  z.object({ text: z.string().trim().min(40).max(LIMITS.aiText) }),
  z.object({ cv: CvSchema }),
]);

/** POST { text } (from an upload) or { cv } (from the guided form). Returns the CV plus suggested wording. */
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
    if (err instanceof AiRefusedError) {
      return jsonError(422, "ai_declined", "The AI could not work on this CV. You can still edit it yourself.", g.headers);
    }
    console.error("cv refine failed:", err instanceof Error ? err.name : "unknown");
    return jsonError(502, "ai_failed", "The AI step did not work this time. Please try again, or edit your CV yourself.", g.headers);
  }
}
