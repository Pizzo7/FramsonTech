"use client";

import { useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { CONSENT_NEEDED, CONSENT_VERSION } from "@/lib/cv/consent";
import { ConsentBox, type ConsentBoxHandle } from "./ConsentBox";

const MAX = 5 * 1024 * 1024;

type Status =
  | { kind: "idle" }
  /** A file is chosen. It is still only in the browser: nothing has been sent. */
  | { kind: "ready"; file: File }
  | { kind: "uploading"; name: string; pct: number }
  /** Already uploaded and refined earlier (the person pressed Back). */
  | { kind: "done"; name: string }
  | { kind: "error"; message: string };

/**
 * Step 1. Choose a CV file (PDF or Word, up to 5 MB) at any time, then tick the consent box.
 * The file is only sent to the server (which reads the text and does not keep the file),
 * and then to the AI, after the box is ticked AND the person presses "Next: AI refine".
 */
export function UploadStep({
  onUploaded,
  onUseForm,
  busy,
  uploadedName,
  onContinue,
}: {
  /** Called with the file's text once it has been read; starts the AI refine. */
  onUploaded: (text: string, fileName: string) => void;
  /** Set when this draft already came from an uploaded file (e.g. after pressing Back). */
  uploadedName: string | null;
  onContinue: () => void;
  onUseForm: () => void;
  busy: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const chooseRef = useRef<HTMLButtonElement>(null);
  const consentRef = useRef<ConsentBoxHandle>(null);
  const consentId = useId();
  const hintId = useId();
  // Agreed earlier for this draft? Then it stays ticked when coming back; otherwise unticked.
  const [consent, setConsent] = useState(Boolean(uploadedName));
  const [attention, setAttention] = useState(false);
  const [hint, setHint] = useState("");
  const [drag, setDrag] = useState(false);
  const [status, setStatus] = useState<Status>(uploadedName ? { kind: "done", name: uploadedName } : { kind: "idle" });

  const hasFile = status.kind === "ready" || status.kind === "done";
  const uploading = status.kind === "uploading";
  const working = uploading || busy;
  const canContinue = consent && hasFile && !working;

  /** Quick checks in the browser. The file is kept here until the person continues. */
  function choose(file: File) {
    setHint("");
    if (file.size > MAX) return setStatus({ kind: "error", message: "That file is bigger than 5 MB. Please upload a smaller file." });
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      return setStatus({
        kind: "error",
        message: /\.doc$/i.test(file.name)
          ? "This is an older Word file (.doc). Please save it as .docx or PDF and upload again."
          : "Please upload a PDF or Word (.docx) file.",
      });
    }
    setStatus({ kind: "ready", file });
  }

  /** Send the file (only after consent), read its text on the server, then start the AI refine. */
  function send(file: File) {
    const form = new FormData();
    form.append("file", file);
    form.append("consent", "true");
    form.append("consentVersion", CONSENT_VERSION);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/cv/upload");
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setStatus({ kind: "uploading", name: file.name, pct: Math.round((e.loaded / e.total) * 100) });
    };
    xhr.onload = () => {
      const body = xhr.response as { text?: string; error?: { message: string } } | null;
      if (xhr.status === 200 && body?.text) {
        setStatus({ kind: "ready", file });
        onUploaded(body.text, file.name);
      } else {
        setStatus({ kind: "error", message: body?.error?.message ?? "The upload did not work. Please try again." });
      }
    };
    xhr.onerror = () => {
      setStatus({ kind: "ready", file });
      setHint("The upload did not work. Check your connection and try again.");
    };
    setStatus({ kind: "uploading", name: file.name, pct: 0 });
    xhr.send(form);
  }

  function next() {
    if (working) return;
    if (!hasFile) {
      setHint("Please upload your CV first.");
      chooseRef.current?.focus();
      return;
    }
    if (!consent) {
      setHint(CONSENT_NEEDED);
      setAttention(true);
      consentRef.current?.draw();
      return;
    }
    setHint("");
    if (status.kind === "ready") send(status.file);
    else onContinue();
  }

  const fileName = status.kind === "ready" ? status.file.name : status.kind === "done" ? status.name : "";

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">Upload your old CV</h2>
      <p className="mt-2 text-muted">We will clean it up and make it easy to read.</p>

      {/* 1. Upload area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!working) setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files?.[0];
          if (f && !working) choose(f);
        }}
        className={cn(
          "mt-6 flex flex-col items-center justify-center rounded-card border-2 border-dashed px-5 py-10 text-center transition-colors",
          hasFile ? "border-[#16A34A] bg-[#F0FDF4]" : drag ? "border-brand bg-brand-tint" : "border-[#CBD5E1] bg-[#F8FAFC]",
        )}
      >
        {uploading ? (
          <div className="w-full max-w-xs">
            <p className="font-semibold text-navy">Reading your CV…</p>
            <div
              role="progressbar"
              aria-label={`Uploading ${status.name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={status.pct}
              className="mt-3 h-2 overflow-hidden rounded-full bg-line"
            >
              <div className="h-full bg-brand transition-[width] duration-200" style={{ width: `${status.pct}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted">{status.pct}%</p>
          </div>
        ) : hasFile ? (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#16A34A] text-white">
              <Icon name="check" className="h-6 w-6" />
            </span>
            <p className="mt-3 font-semibold text-[#166534]" role="status">
              {status.kind === "done" ? "Uploaded" : "File ready"}
            </p>
            <p className="mt-1 max-w-full truncate text-sm text-muted">{fileName}</p>
            {!busy && (
              <button type="button" onClick={() => inputRef.current?.click()} className="mt-3 min-h-11 cursor-pointer text-sm font-semibold text-brand underline-offset-4 hover:underline">
                Choose a different file
              </button>
            )}
          </>
        ) : (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand ring-1 ring-line">
              <Icon name="file" className="h-6 w-6" />
            </span>
            <p className="mt-3 font-semibold text-navy">Drop your CV here</p>
            <p className="mt-1 text-sm text-muted">PDF or Word, up to 5 MB</p>
            <button ref={chooseRef} type="button" onClick={() => inputRef.current?.click()} className={buttonClass("secondary", "mt-5 min-h-11")}>
              Choose a file
            </button>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          aria-label="Choose your CV file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) choose(f);
            e.target.value = "";
          }}
        />
      </div>

      {status.kind === "error" && (
        <p role="alert" className="mt-3 rounded-btn border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
          {status.message}
        </p>
      )}

      {/* 2. Lock line */}
      <p className="mt-4 flex items-start gap-2 text-sm text-muted">
        <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
        Your file is only used to make your CV. We read the text and do not keep the file. Your draft is saved on this device only. The text is sent to our AI
        service to improve it.
      </p>

      {/* 3. Consent */}
      <ConsentBox
        ref={consentRef}
        id={consentId}
        checked={consent}
        attention={attention}
        className="mt-5"
        onChange={(v) => {
          setConsent(v);
          if (v) {
            setAttention(false);
            if (hint === CONSENT_NEEDED) setHint("");
          }
        }}
      />

      {/* 4. Continue */}
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-start sm:justify-between">
        <button type="button" onClick={onUseForm} className="min-h-11 cursor-pointer text-left text-sm font-semibold text-brand underline-offset-4 hover:underline">
          Starting from scratch? Fill the guided form instead
        </button>
        <div className="flex flex-col sm:items-end">
          <button
            type="button"
            onClick={next}
            aria-disabled={!canContinue}
            aria-describedby={hint ? hintId : undefined}
            className={buttonClass(
              "primary",
              "w-full sm:w-auto aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:translate-y-0 aria-disabled:hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
            )}
          >
            {uploading ? "Reading your CV…" : busy ? "Improving your wording…" : "Next: AI refine"}
            {!working && <Icon name="arrow" className="h-4 w-4" />}
          </button>
          {/* Space is kept for the message so nothing jumps when it appears. */}
          <p id={hintId} aria-live="polite" className="mt-2 min-h-5 text-sm font-medium text-[#B91C1C]">
            {hint}
          </p>
        </div>
      </div>
    </div>
  );
}
