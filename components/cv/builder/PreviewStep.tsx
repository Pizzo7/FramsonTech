"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { TEMPLATES, type Cv, type TemplateId } from "@/lib/cv/schema";
import { CV_WATERMARK_TEXT } from "@/lib/cv/watermark";
import { postJson } from "./state";
import { UnlockDialog } from "./UnlockDialog";

type Preview = { pages: string[]; total: number };

/**
 * Step 3. Template picker (left; a row on mobile), A4 preview (middle), checklist and price (right).
 * The preview is a low-resolution picture of a WATERMARKED PDF made on the server.
 */
export function PreviewStep({
  cv,
  template,
  onTemplate,
  onEdit,
  onBack,
  priceLabel,
}: {
  cv: Cv;
  template: TemplateId;
  onTemplate: (t: TemplateId) => void;
  onEdit: () => void;
  onBack: () => void;
  priceLabel: string;
}) {
  const [result, setResult] = useState<{ key: string; preview?: Preview; error?: string } | null>(null);
  const [unlock, setUnlock] = useState(false);
  const key = `${template}:${JSON.stringify(cv)}`;
  const loading = result?.key !== key;

  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      postJson<Preview>("/api/cv/preview", { cv, template }, ctrl.signal)
        .then((preview) => setResult({ key, preview }))
        .catch((e: Error) => {
          if (e.name !== "AbortError") setResult({ key, error: e.message });
        });
    }, 150);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [key, cv, template]);

  const pages = result?.preview?.pages ?? [];

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">Preview your CV</h2>
      <p className="mt-2 text-muted">Preview is free. Pick a template.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[140px_minmax(0,1fr)_220px] lg:items-start">
        {/* Template picker */}
        <fieldset className="min-w-0">
          <legend className="sr-only">Template</legend>
          <div className="flex gap-3 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {TEMPLATES.map((t) => (
              <label
                key={t.id}
                className={cn(
                  "relative flex w-[104px] shrink-0 cursor-pointer flex-col items-center rounded-btn border-2 bg-white p-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand lg:w-full",
                  template === t.id ? "border-brand" : "border-line hover:border-[#94A3B8]",
                )}
              >
                <input type="radio" name="cv-template" value={t.id} checked={template === t.id} onChange={() => onTemplate(t.id)} className="sr-only" />
                <Thumb id={t.id} />
                <span className={cn("mt-1.5 text-sm font-semibold", template === t.id ? "text-brand" : "text-navy")}>{t.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* A4 preview */}
        <div className="min-w-0">
          <div className="relative mx-auto w-full max-w-[520px]">
            {pages.length > 0 ? (
              <div className={cn("space-y-4 transition-opacity", loading && "opacity-60")}>
                {pages.map((src, i) => (
                  // A data: URL picture made on the server, so next/image is not needed.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={src}
                    alt={`Preview of your CV, page ${i + 1} of ${result?.preview?.total ?? pages.length}, marked ${CV_WATERMARK_TEXT}`}
                    className="block aspect-[210/297] w-full border border-line bg-white select-none"
                    draggable={false}
                  />
                ))}
              </div>
            ) : (
              <div className="flex aspect-[210/297] w-full items-center justify-center border border-line bg-white text-sm text-muted">
                {result?.error ? "" : "Making your preview…"}
              </div>
            )}
            {loading && pages.length > 0 && (
              <p role="status" className="absolute top-3 left-1/2 -translate-x-1/2 rounded-btn bg-navy px-3 py-1.5 text-sm text-white">
                Updating preview…
              </p>
            )}
          </div>
          {result?.error && !loading && (
            <p role="alert" className="mx-auto mt-3 max-w-[520px] rounded-btn border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
              {result.error}
            </p>
          )}
          {(result?.preview?.total ?? 0) > pages.length && (
            <p className="mt-3 text-center text-sm text-muted">
              Showing the first {pages.length} of {result?.preview?.total} pages.
            </p>
          )}
        </div>

        {/* Checklist + price */}
        <div className="rounded-card border border-line bg-white p-5">
          <ul className="space-y-3 text-navy">
            {["ATS-friendly layout", "Edit any line", "Download as PDF"].map((t) => (
              <li key={t} className="flex items-center gap-2 font-medium">
                <Icon name="check" className="h-5 w-5 shrink-0 text-brand" />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-line pt-5">
            <p className="text-sm text-muted">Price</p>
            <p className="text-3xl font-extrabold tracking-tight text-navy">{priceLabel}</p>
            <p className="mt-1 text-sm text-muted">One CV. Building and previewing are free.</p>
          </div>
          <button type="button" onClick={() => setUnlock(true)} className={buttonClass("primary", "mt-5 w-full")}>
            <Icon name="lock" className="h-4 w-4" />
            Unlock your PDF
          </button>
          <button type="button" onClick={onEdit} className={buttonClass("secondary", "mt-3 w-full")}>
            Edit any line
          </button>
        </div>
      </div>

      <div className="mt-8 border-t border-line pt-6">
        <button type="button" onClick={onBack} className={buttonClass("secondary")}>
          <Icon name="arrow" className="h-4 w-4 rotate-180" />
          Back
        </button>
      </div>

      <UnlockDialog open={unlock} onClose={() => setUnlock(false)} priceLabel={priceLabel} />
    </div>
  );
}

/** Small drawings of each template (decorative). */
function Thumb({ id }: { id: TemplateId }) {
  const lines = (n: number, w = ["90%", "75%", "85%", "60%"]) =>
    Array.from({ length: n }, (_, i) => <span key={i} className="block h-[3px] rounded-full bg-[#CBD5E1]" style={{ width: w[i % w.length] }} />);
  return (
    <span aria-hidden="true" className="block aspect-[210/297] w-full overflow-hidden rounded-[4px] border border-line bg-white">
      {id === "modern" ? (
        <span className="block h-[22%] bg-navy p-1.5">
          <span className="block h-[4px] w-1/2 rounded-full bg-white" />
          <span className="mt-1 block h-[3px] w-1/3 rounded-full bg-[#93C5FD]" />
        </span>
      ) : (
        <span className={cn("block p-1.5", id === "simple" && "flex flex-col items-center")}>
          <span className={cn("block h-[4px] w-1/2 rounded-full", id === "simple" ? "bg-[#111]" : "bg-navy")} />
          <span className={cn("mt-1 block h-[3px] w-1/3 rounded-full", id === "simple" ? "bg-[#6B7280]" : "bg-brand")} />
        </span>
      )}
      <span className="block space-y-1 px-1.5 pt-1.5">
        <span className={cn("block h-[3px] w-1/3 rounded-full", id === "simple" ? "bg-[#111]" : "bg-brand")} />
        {lines(3)}
        <span className={cn("mt-1.5 block h-[3px] w-1/3 rounded-full", id === "simple" ? "bg-[#111]" : "bg-brand")} />
        {lines(4)}
      </span>
    </span>
  );
}
