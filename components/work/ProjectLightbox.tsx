"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/data/projects";
import { Icon } from "@/components/ui/Icon";

/**
 * Large view of a project's video or image on a dark overlay.
 * Built on <dialog>: Escape closes it and keyboard focus stays inside.
 * Left/right arrow buttons (and arrow keys) move between projects.
 * The video file only loads while the popup is open.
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
  const p = index === null ? null : items[index];
  const many = items.length > 1;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (p && !d.open) {
      d.showModal();
      document.body.style.overflow = "hidden";
    }
    if (!p && d.open) d.close();
    return () => {
      if (!p) document.body.style.overflow = "";
    };
  }, [p]);

  const go = (step: number) => index !== null && onIndex((index + step + items.length) % items.length);

  return (
    <dialog
      ref={ref}
      aria-label={p ? `${p.name}, large view` : "Project"}
      onClose={() => {
        document.body.style.overflow = "";
        onClose();
      }}
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="m-auto w-[min(72rem,calc(100vw-1.5rem))] max-w-none overflow-visible bg-transparent p-0 text-white backdrop:bg-[#0B1B3F]/90"
    >
      {p && (
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="min-w-0 truncate font-semibold">
              {p.name}
              {many && index !== null && (
                <span className="ml-2 text-sm font-normal text-white/70">
                  {index + 1} of {items.length}
                </span>
              )}
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => ref.current?.close()}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#0B1B3F] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Icon name="close" className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </button>
          </div>

          <div className="relative">
            <div className="relative aspect-video w-full overflow-hidden rounded-[12px] bg-black">
              {p.video ? (
                <video key={p.id} src={p.video} poster={p.poster} controls autoPlay muted playsInline className="absolute inset-0 h-full w-full object-contain" />
              ) : (
                // Plain <img>: full-size picture shown as-is inside the popup.
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p.id} src={p.poster} alt={`${p.name} screens`} className="absolute inset-0 h-full w-full object-contain" />
              )}
            </div>

            {many && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous project"
                  className="absolute top-1/2 left-2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#0B1B3F] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white xl:-left-14"
                >
                  <Icon name="arrow" className="h-5 w-5 rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next project"
                  className="absolute top-1/2 right-2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#0B1B3F] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white xl:-right-14"
                >
                  <Icon name="arrow" className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
