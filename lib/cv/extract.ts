import "server-only";
import { LIMITS } from "./schema";

export type ExtractResult =
  | { ok: true; text: string; kind: "pdf" | "docx" }
  | { ok: false; code: "too_large" | "bad_type" | "old_word" | "no_text" | "too_long" | "unreadable"; message: string };

/** Check the file's real type from its first bytes (not just the name). */
function sniff(bytes: Uint8Array): "pdf" | "docx" | "doc" | null {
  const head = Buffer.from(bytes.subarray(0, 8));
  if (head.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";
  // .docx is a ZIP file that contains word/document.xml
  if (head[0] === 0x50 && head[1] === 0x4b && head[2] === 0x03 && head[3] === 0x04) {
    const sample = Buffer.from(bytes.subarray(0, Math.min(bytes.length, 64 * 1024))).toString("latin1");
    return sample.includes("word/") ? "docx" : null;
  }
  // Old binary Word (.doc) files start with the OLE signature
  if (head.toString("hex") === "d0cf11e0a1b11ae1") return "doc";
  return null;
}

function tidy(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t ]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((l) => l.trim())
    .join("\n")
    .trim();
}

/** Validate an uploaded CV and pull out its text. The file itself is never saved. */
export async function extractCvText(bytes: Uint8Array): Promise<ExtractResult> {
  if (bytes.byteLength > LIMITS.uploadBytes) {
    return { ok: false, code: "too_large", message: "That file is bigger than 5 MB. Please upload a smaller file." };
  }
  const kind = sniff(bytes);
  if (kind === "doc") {
    return {
      ok: false,
      code: "old_word",
      message: "This is an older Word file (.doc). Please save it as .docx or PDF and upload again.",
    };
  }
  if (!kind) {
    return { ok: false, code: "bad_type", message: "Please upload a PDF or Word (.docx) file." };
  }

  let text = "";
  try {
    if (kind === "pdf") {
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(bytes));
      const result = await extractText(pdf, { mergePages: true });
      text = result.text;
    } else {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
      text = result.value;
    }
  } catch {
    return { ok: false, code: "unreadable", message: "We couldn't read that file. It may be damaged or password-protected." };
  }

  text = tidy(text);
  if (text.replace(/\s/g, "").length < 40) {
    return {
      ok: false,
      code: "no_text",
      message:
        kind === "pdf"
          ? "This PDF looks like a scanned picture, so there is no text we can read. Please use the guided form instead."
          : "We couldn't find any text in this file. Please use the guided form instead.",
    };
  }
  if (text.length > LIMITS.aiText) {
    return {
      ok: false,
      code: "too_long",
      message: `This CV is very long (over ${LIMITS.aiText.toLocaleString()} characters). Please shorten it or use the guided form.`,
    };
  }
  return { ok: true, text, kind };
}
