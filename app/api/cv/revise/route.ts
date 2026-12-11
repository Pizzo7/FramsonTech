import * as z from "zod";
import { AI_LIMITS } from "@/config/ai-limits";
import { AiRefusedError, aiConfigured } from "@/lib/ai/provider";
import { CV_OFF_TOPIC, reviseCv } from "@/lib/ai/revise";
import { guard } from "@/lib/cv/api";
import { TOO_MANY_MESSAGE, cvSessionId, editsLeft, refundEdit, reserveEdit, takeAiCall } from "@/lib/cv/ai-limits";
import { CvSchema } from "@/lib/cv/schema";

/** Room for one AI try and one retry (see lib/ai/provider.ts). */
export const maxDuration = 130;

const Body = z.object({
  cv: CvSchema,
  message: z.string().trim().min(1).max(AI_LIMITS.messageMaxChars),
});

/** JSON reply that always says how many AI edits are left. */
function reply(status: number, body: Record<string, unknown>, headers: Record<string, string>) {
  return Response.json(body, { status, headers });
}
const err = (status: number, code: string, message: string, left: number | null, headers: Record<string, string>) =>
  reply(status, { error: { code, message }, left }, headers);

/** GET: how many AI edits are left in this CV session (null = no session yet). */
export async function GET(req: Request) {
  return Response.json({ left: await editsLeft(cvSessionId(req)) }, { headers: { "Cache-Control": "no-store" } });
}

/**
 * POST { cv, message }: change the CV's wording as asked.
 * Limits (config/ai-limits.ts), all checked here, never trusted from the browser:
 * edits per CV session (cookie made by the refine step), AI calls per IP per hour,
 * message length. An edit is only used when the AI call works and changes something.
 * Never logs the CV or the message.
 */
export async function POST(req: Request) {
  const g = guard(req, "revise", 40, 30);
  if (g.error) return g.error;
  const h = g.headers;

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return err(400, "bad_request", `Please write a short request (up to ${AI_LIMITS.messageMaxChars} characters).`, null, h);
  }

  const id = cvSessionId(req);
  const left = await editsLeft(id);
  if (!id || left === null) {
    return err(409, "no_session", "AI changes are not available for this CV any more. You can still edit the text yourself, then continue.", 0, h);
  }
  if (left <= 0) {
    return err(429, "edits_used", "You have used your AI changes. You can still edit the text yourself, then continue.", 0, h);
  }
  if (!aiConfigured()) {
    return err(503, "ai_off", "AI changes are not switched on yet. You can still edit the text yourself.", left, h);
  }

  const ip = await takeAiCall(req);
  if (!ip.ok) return err(429, "too_many", TOO_MANY_MESSAGE, left, { ...h, "Retry-After": String(ip.retryAfter) });

  if (!(await reserveEdit(id))) {
    return err(429, "edits_used", "You have used your AI changes. You can still edit the text yourself, then continue.", 0, h);
  }

  try {
    const result = await reviseCv(parsed.data.cv, parsed.data.message);
    if (result.offTopic || result.changed === 0) {
      await refundEdit(id); // nothing changed, so the edit is not used
      return reply(200, result.offTopic ? { offTopic: true, message: CV_OFF_TOPIC, left } : { cv: parsed.data.cv, changed: 0, left }, h);
    }
    return reply(200, { cv: result.cv, changed: result.changed, left: left - 1 }, h);
  } catch (e) {
    await refundEdit(id); // a failed call does not use the person's edit
    console.error("cv revise failed:", e instanceof AiRefusedError ? "ai_declined" : e instanceof Error ? e.name : "unknown");
    return err(502, "ai_failed", "The AI could not make that change this time. Your CV has not changed. Please try again.", left, h);
  }
}
