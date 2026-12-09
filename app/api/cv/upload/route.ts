import { extractCvText } from "@/lib/cv/extract";
import { LIMITS } from "@/lib/cv/schema";
import { jsonError } from "@/lib/rate-limit";
import { guard } from "@/lib/cv/api";

/**
 * POST a CV file (form field "file"). Checks size and real file type on the
 * server, reads the text, and returns it. The file itself is never saved.
 */
export async function POST(req: Request) {
  const g = guard(req, "upload", 20, 10);
  if (g.error) return g.error;

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > LIMITS.uploadBytes + 64 * 1024) {
    return jsonError(413, "too_large", "That file is bigger than 5 MB. Please upload a smaller file.", g.headers);
  }

  let file: FormDataEntryValue | null = null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return jsonError(400, "bad_request", "We could not read the upload. Please try again.", g.headers);
  }
  if (!(file instanceof File)) return jsonError(400, "no_file", "Please choose a file to upload.", g.headers);
  if (file.size > LIMITS.uploadBytes) {
    return jsonError(413, "too_large", "That file is bigger than 5 MB. Please upload a smaller file.", g.headers);
  }

  const result = await extractCvText(new Uint8Array(await file.arrayBuffer()));
  if (!result.ok) return jsonError(422, result.code, result.message, g.headers);
  return Response.json({ text: result.text, kind: result.kind }, { headers: g.headers });
}
