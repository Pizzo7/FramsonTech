"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Globe, X } from "lucide-react";
import { isFilled, type Project } from "@/data/projects";

/**
 * Project popup: navy overlay (70%), white panel (max 960px) with the large
 * video (with controls) or image, then title, full description, role and the
 * demo link. Built on <dialog>: Escape closes it and focus stays inside.
 * Previous / next arrows (and the arrow keys) move between projects.
 * The video only exists while the popup is open, so it unloads on close.
 */
export function ProjectLightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: Project[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const p = index === null ? null : items[index];
  const many = items.length > 1;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (p && !d.open) {
      d.showModal();
      document.body.style.overflow = "hidden";
      // Start on the Close button (not the video), so arrow keys move between projects.
      closeRef.current?.focus();
    }
    if (!p && d.open) d.close();
  }, [p]);

  const go = (step: number) => index !== null && onIndex((index + step + items.length) % items.length);

  const arrow =
    "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-navy transition-colors hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

  return (
    <dialog
      ref={ref}
      aria-labelledby={p ? "project-popup-title" : undefined}
      aria-label={p ? undefined : "Project"}
      onClose={() => {
        document.body.style.overflow = "";
        onClose();
      }}
      onKeyDown={(e) => {
        if (!many || (e.target as HTMLElement).tagName === "VIDEO") return;
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(960px,calc(100vw-1.5rem))] max-w-none overflow-y-auto rounded-2xl bg-white p-0 text-navy backdrop:bg-navy/70"
    >
      {p && (
        <div>
          <div className="relative aspect-video w-full bg-navy">
            {p.video ? (
              <video key={p.id} src={p.video} poster={p.poster} controls autoPlay muted playsInline className="absolute inset-0 h-full w-full object-contain" />
            ) : (
              // Plain <img>: the full picture, shown as-is inside the popup.
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.id} src={p.poster} alt={`${p.name} screens`} className="absolute inset-0 h-full w-full object-contain" />
            )}
            <button
              ref={closeRef}
              type="button"
              onClick={() => ref.current?.close()}
              className="absolute top-3 right-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-navy shadow-[0_1px_4px_rgba(11,27,63,0.25)] hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X aria-hidden="true" className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </button>
          </div>

          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
            <div className="min-w-0">
              <h2 id="project-popup-title" className="text-2xl font-bold">
                {p.name}
              </h2>
              {isFilled(p.description) && <p className="mt-2 text-[15px] leading-normal text-muted">{p.description}</p>}
              {isFilled(p.role) && <p className="mt-3 text-sm text-muted">Our role: {p.role}</p>}
              {isFilled(p.demo) && (
                <a
                  href={p.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-sm font-bold text-brand hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <Globe aria-hidden="true" className="h-4 w-4" />
                  Open live demo
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>

            {many && index !== null && (
              <div className="flex shrink-0 items-center gap-3">
                <button type="button" onClick={() => go(-1)} aria-label="Previous project" className={arrow}>
                  <ArrowLeft aria-hidden="true" className="h-5 w-5" />
                </button>
                <span className="text-sm text-muted" aria-live="polite">
                  {index + 1} of {items.length}
                </span>
                <button type="button" onClick={() => go(1)} aria-label="Next project" className={arrow}>
                  <ArrowRight aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
