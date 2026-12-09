"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const MAX = 5 * 1024 * 1024;

type Status =
  | { kind: "idle" }
  | { kind: "uploading"; name: string; pct: number }
  | { kind: "done"; name: string }
  | { kind: "error"; message: string };

/**
 * Step 1. Drop box (PDF or Word, up to 5 MB) with a progress bar, then a green "Uploaded" state.
 * The server checks the real file type and size and reads the text; it does not keep the file.
 */
export function UploadStep({
  onUploaded,
  onUseForm,
  busy,
  uploadedName,
  onContinue,
}: {
  onUploaded: (text: string, fileName: string) => void;
  /** Set when this draft already came from an uploaded file (e.g. after pressing Back). */
  uploadedName: string | null;
  onContinue: () => void;
  onUseForm: () => void;
  busy: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const consentId = useId();
  const [consent, setConsent] = useState(Boolean(uploadedName));
  const [drag, setDrag] = useState(false);
  const [status, setStatus] = useState<Status>(uploadedName ? { kind: "done", name: uploadedName } : { kind: "idle" });
  const [consentGiven] = useState(Boolean(uploadedName));
  const [text, setText] = useState<{ value: string; name: string } | null>(null);

  function pick() {
    if (!consent) {
      setStatus({ kind: "error", message: "Please tick the box to agree before uploading." });
      document.getElementById(consentId)?.focus();
      return;
    }
    inputRef.current?.click();
  }

  function send(file: File) {
    if (!consent) {
      setStatus({ kind: "error", message: "Please tick the box to agree before uploading." });
      return;
    }
    // Quick checks here for fast feedback; the server checks again properly.
    if (file.size > MAX) return setStatus({ kind: "error", message: "That file is bigger than 5 MB. Please upload a smaller file." });
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      return setStatus({
        kind: "error",
        message: /\.doc$/i.test(file.name)
          ? "This is an older Word file (.doc). Please save it as .docx or PDF and upload again."
          : "Please upload a PDF or Word (.docx) file.",
      });
    }
    const form = new FormData();
    form.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/cv/upload");
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setStatus({ kind: "uploading", name: file.name, pct: Math.round((e.loaded / e.total) * 100) });
    };
    xhr.onload = () => {
      const body = xhr.response as { text?: string; error?: { message: string } } | null;
      if (xhr.status === 200 && body?.text) {
        setStatus({ kind: "done", name: file.name });
        setText({ value: body.text, name: file.name });
      } else {
        setStatus({ kind: "error", message: body?.error?.message ?? "The upload did not work. Please try again." });
      }
    };
    xhr.onerror = () => setStatus({ kind: "error", message: "The upload did not work. Check your connection and try again." });
    setStatus({ kind: "uploading", name: file.name, pct: 0 });
    xhr.send(form);
  }

  const uploading = status.kind === "uploading";

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">Upload your old CV</h2>
      <p className="mt-2 text-muted">We will clean it up and make it easy to read.</p>

      <label htmlFor={consentId} className="mt-6 flex cursor-pointer items-start gap-3 rounded-btn border border-line bg-white p-4 text-sm leading-relaxed text-navy">
        <input
          id={consentId}
          type="checkbox"
          checked={consent}
          onChange={(e) => {
            setConsent(e.target.checked);
            if (status.kind === "error") setStatus({ kind: "idle" });
          }}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#1D4ED8]"
        />
        <span>
          I agree that Framson Technologies can read my CV to improve it. My file is only used to make my CV. See the{" "}
          <Link href="/privacy" className="font-semibold text-brand underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files?.[0];
          if (f) send(f);
        }}
        className={cn(
          "mt-4 flex flex-col items-center justify-center rounded-card border-2 border-dashed px-5 py-10 text-center transition-colors",
          status.kind === "done" ? "border-[#16A34A] bg-[#F0FDF4]" : drag ? "border-brand bg-brand-tint" : "border-[#CBD5E1] bg-[#F8FAFC]",
        )}
      >
        {status.kind === "done" ? (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#16A34A] text-white">
              <Icon name="check" className="h-6 w-6" />
            </span>
            <p className="mt-3 font-semibold text-[#166534]" role="status">
              Uploaded
            </p>
            <p className="mt-1 max-w-full truncate text-sm text-muted">{status.name}</p>
          </>
        ) : (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand ring-1 ring-line">
              <Icon name="file" className="h-6 w-6" />
            </span>
            <p className="mt-3 font-semibold text-navy">Drop your CV here</p>
            <p className="mt-1 text-sm text-muted">PDF or Word, up to 5 MB</p>
            <button type="button" onClick={pick} disabled={uploading} className={buttonClass("secondary", "mt-5 min-h-11")}>
              Choose a file
            </button>
          </>
        )}

        {uploading && (
          <div className="mt-5 w-full max-w-xs">
            <div
              role="progressbar"
              aria-label={`Uploading ${status.name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={status.pct}
              className="h-2 overflow-hidden rounded-full bg-line"
            >
              <div className="h-full bg-brand transition-[width] duration-200" style={{ width: `${status.pct}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted">Uploading… {status.pct}%</p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) send(f);
            e.target.value = "";
          }}
        />
      </div>

      {status.kind === "error" && (
        <p role="alert" className="mt-3 rounded-btn border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
          {status.message}
        </p>
      )}

      <p className="mt-4 flex items-start gap-2 text-sm text-muted">
        <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
        Your file is only used to make your CV. We read the text and do not keep the file. Your draft is saved on this device only.
      </p>

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={onUseForm} className="min-h-11 cursor-pointer text-left text-sm font-semibold text-brand underline-offset-4 hover:underline">
          Starting from scratch? Fill the guided form instead
        </button>
        {text ? (
          <button type="button" disabled={busy} onClick={() => onUploaded(text.value, text.name)} className={buttonClass("primary")}>
            {busy ? "Improving your wording…" : "Next: AI refine"}
            {!busy && <Icon name="arrow" className="h-4 w-4" />}
          </button>
        ) : uploadedName && consentGiven && status.kind === "done" ? (
          <button type="button" onClick={onContinue} className={buttonClass("primary")}>
            Next: AI refine
            <Icon name="arrow" className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      {status.kind === "done" && (
        <button
          type="button"
          onClick={() => {
            setText(null);
            setStatus({ kind: "idle" });
          }}
          className="mt-3 min-h-11 cursor-pointer text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          Upload a different file
        </button>
      )}
    </div>
  );
}
