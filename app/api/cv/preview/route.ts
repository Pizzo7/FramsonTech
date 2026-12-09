import * as z from "zod";
import { CvSchema, TemplateIdSchema } from "@/lib/cv/schema";
import { renderPreview } from "@/lib/cv/pdf/preview";
import { jsonError } from "@/lib/rate-limit";
import { guard } from "@/lib/cv/api";

const Body = z.object({ cv: CvSchema, template: TemplateIdSchema });

/** POST { cv, template } -> low-resolution WATERMARKED page images. The clean PDF is never made here. */
export async function POST(req: Request) {
  const g = guard(req, "preview", 60, 40);
  if (g.error) return g.error;

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "bad_request", "Some of your CV text is too long. Please shorten it.", g.headers);
  try {
    return Response.json(await renderPreview(parsed.data.cv, parsed.data.template), { headers: g.headers });
  } catch (err) {
    console.error("cv preview failed:", err instanceof Error ? err.name : "unknown");
    return jsonError(500, "preview_failed", "We could not make the preview. Please try again.", g.headers);
  }
}
