"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";

export type ModalVideo = { src: string; title: string; poster: string | null };

/**
 * Video popup built on the browser's <dialog>, which gives us Escape-to-close
 * and keeps keyboard focus inside. The <video> only exists while open, so the
 * file is downloaded only when opened and stops as soon as it closes.
 */
export function VideoModal({ video, onClose }: { video: ModalVideo | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (video && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    } else if (!video && dialog.open) {
      dialog.close();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [video]);

  return (
    <dialog
      ref={ref}
      aria-label={video ? `Video: ${video.title}` : "Video"}
      onClose={onClose}
      onClick={(e) => {
        // A click on the dark backdrop (outside the content) closes it.
        if (e.target === e.currentTarget) onClose();
      }}
      className="video-modal m-auto w-[min(64rem,calc(100vw-2rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-navy/85"
    >
      {video && (
        <div className="relative">
          <div className="mb-3 flex items-center justify-between gap-4">
            <p className="truncate font-semibold text-white">{video.title}</p>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-btn bg-white text-navy transition-colors hover:bg-surface"
            >
              <Icon name="close" className="h-5 w-5" />
              <span className="sr-only">Close video</span>
            </button>
          </div>
          <div className="overflow-hidden rounded-card bg-black shadow-soft">
            <video
              key={video.src}
              src={video.src}
              poster={video.poster ?? undefined}
              controls
              autoPlay
              playsInline
              preload="auto"
              className="aspect-video w-full bg-black"
            />
          </div>
        </div>
      )}
    </dialog>
  );
}
