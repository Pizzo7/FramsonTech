"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Shows a poster image first. The video file is only downloaded when the
 * visitor presses play, which keeps pages fast.
 * `playButton="corner"` puts a small play button in the lower left.
 */
export function VideoPlayer({
  src,
  poster,
  title,
  className,
  playButton = "center",
  rounded = "rounded-card",
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  src: string;
  poster: string | null;
  title: string;
  className?: string;
  playButton?: "center" | "corner";
  /** Corner radius class, e.g. "rounded-[12px]". */
  rounded?: string;
  sizes?: string;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={cn("relative aspect-video overflow-hidden border border-line bg-navy", rounded, className)}>
      {playing ? (
        <video
          src={src}
          poster={poster ?? undefined}
          controls
          autoPlay
          playsInline
          preload="auto"
          className="h-full w-full bg-navy object-contain"
          aria-label={title}
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full cursor-pointer"
          aria-label={`Play video: ${title}`}
        >
          {poster ? (
            <Image src={poster} alt="" fill sizes={sizes} className="object-contain" />
          ) : (
            <span className="absolute inset-0 flex flex-col items-start justify-end bg-navy p-6 text-left sm:p-8">
              <Image src="/brand/logo/framson-mark-white.svg" alt="" width={40} height={39} unoptimized className="mb-auto" />
              <span className="text-lg font-semibold text-white sm:text-xl">{title}</span>
            </span>
          )}
          {playButton === "center" ? (
            <span className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-btn bg-white text-brand shadow-soft transition duration-150 group-hover:-translate-y-[calc(50%+2px)]">
              <Icon name="play" className="ml-0.5 h-6 w-6" />
            </span>
          ) : (
            <span className="absolute bottom-3 left-3 flex h-10 items-center gap-1.5 rounded-btn bg-white px-3 text-sm font-semibold text-navy shadow-soft transition-colors duration-150 group-hover:text-brand">
              <Icon name="play" className="h-4 w-4" />
              Play
            </span>
          )}
        </button>
      )}
    </div>
  );
}
