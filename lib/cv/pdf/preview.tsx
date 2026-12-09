import "server-only";
import { renderToBuffer } from "@react-pdf/renderer";
import type { Cv, TemplateId } from "@/lib/cv/schema";
import { CvDocument } from "./CvDocument";

/** Max pages shown in the preview. */
const MAX_PAGES = 3;

/**
 * Low-resolution preview images of the WATERMARKED PDF (never the clean one).
 * Returns JPEG data URLs, one per page (up to 3), plus the total page count.
 */
export async function renderPreview(cv: Cv, template: TemplateId) {
  const pdf = await renderToBuffer(<CvDocument cv={cv} template={template} watermark />);
  const { getDocumentProxy, renderPageAsImage } = await import("unpdf");
  const doc = await getDocumentProxy(new Uint8Array(pdf));
  const pages: string[] = [];
  for (let n = 1; n <= Math.min(doc.numPages, MAX_PAGES); n++) {
    pages.push(
      await renderPageAsImage(doc, n, {
        canvasImport: () => import("@napi-rs/canvas"),
        width: 620, // about 75 dpi for A4: readable on screen, not print quality
        format: "jpeg",
        quality: 0.6,
        toDataURL: true,
      }),
    );
  }
  const total = doc.numPages;
  await doc.cleanup();
  return { pages, total };
}
