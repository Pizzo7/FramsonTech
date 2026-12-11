"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { TEMPLATES, type Cv, type TemplateId } from "@/lib/cv/schema";
import { CV_WATERMARK_TEXT } from "@/lib/cv/watermark";
import { postJson } from "./state";
import { UnlockDialog } from "./UnlockDialog";

type Preview = { pages: string[]; total: number };

/**
 * Step 3. Template picker (left; a snap-scroll row above the preview on phones), A4 preview (middle; tap for a
 * larger view), checklist and price (right).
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
  const bigView = useRef<HTMLDialogElement>(null);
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
        {/* Template picker: a snap-scroll row above the preview on phones, a column on desktop.
            Plain buttons (aria-pressed), not hidden radio inputs inside labels, so a tap always lands. */}
        <div role="group" aria-label="Template" className="min-w-0">
          <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pt-1 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0 lg:flex-col lg:overflow-visible lg:pt-0">
            {TEMPLATES.map((t) => {
              const selected = template === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onTemplate(t.id)}
                  className={cn(
                    "relative flex w-[96px] shrink-0 cursor-pointer touch-manipulation snap-start flex-col items-center rounded-btn border-2 bg-white p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:w-full",
                    selected ? "border-brand" : "border-line hover:border-[#94A3B8]",
                  )}
                >
                  <Thumb id={t.id} />
                  <span className={cn("mt-1.5 text-sm font-semibold", selected ? "text-brand" : "text-navy")}>{t.name}</span>
                  {selected && (
                    <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white ring-2 ring-white">
                      <Icon name="check" className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* A4 preview */}
        <div className="min-w-0">
          <div className="relative mx-auto w-full max-w-[520px]">
            {pages.length > 0 ? (
              // Tap the preview to open a larger view.
              <button
                type="button"
                onClick={() => bigView.current?.showModal()}
                className={cn("block w-full cursor-zoom-in space-y-4 rounded-[2px] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand", loading && "opacity-60")}
              >
                <span className="sr-only">Open a larger view. </span>
                <Pages pages={pages} total={result?.preview?.total ?? pages.length} />
              </button>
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
          {pages.length > 0 && <p className="mt-2 text-center text-sm text-muted">Tap the preview to see it bigger.</p>}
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
          <p className="mt-3 text-center text-xs text-muted">
            By paying you agree to the{" "}
            <a href="/terms#cv-builder-terms" target="_blank" rel="noopener" className="font-semibold text-brand underline underline-offset-2">
              Terms
            </a>
            .
          </p>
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

      {/* Larger view of the (watermarked) preview. Closes with the button, Escape or a tap outside the pages. */}
      <dialog
        ref={bigView}
        aria-label="Larger view of your CV preview"
        onClick={(e) => e.target === e.currentTarget && bigView.current?.close()}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-auto bg-[#F4F8FF] p-0 backdrop:bg-navy/60"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-4 py-2">
          <p className="font-semibold text-navy">Preview</p>
          <button
            type="button"
            onClick={() => bigView.current?.close()}
            aria-label="Close the larger view"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-btn text-navy hover:bg-[#F4F8FF] focus-visible:outline-2 focus-visible:outline-brand"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>
        <div className="w-max min-w-full space-y-4 p-4" onClick={(e) => e.target === e.currentTarget && bigView.current?.close()}>
          <Pages pages={pages} total={result?.preview?.total ?? pages.length} big />
        </div>
      </dialog>
    </div>
  );
}

/** The preview pictures. `big`: the larger view (the pictures' own size, pan on small screens). */
function Pages({ pages, total, big }: { pages: string[]; total: number; big?: boolean }) {
  return (
    <>
      {pages.map((src, i) => (
        // A data: URL picture made on the server, so next/image is not needed.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={i}
          src={src}
          alt={`Preview of your CV, page ${i + 1} of ${total}, marked ${CV_WATERMARK_TEXT}`}
          className={cn("block aspect-[210/297] border border-line bg-white select-none", big ? "mx-auto w-[620px] max-w-none" : "w-full")}
          draggable={false}
        />
      ))}
    </>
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
