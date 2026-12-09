"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useMediaQuery, useSaveData } from "@/lib/use-browser";
import { cn } from "@/lib/cn";

/**
 * Muted, looping video that fills its parent (position the parent yourself).
 * - The file is only requested when the video is near the screen.
 * - Plays while on screen, pauses when it leaves.
 * - Reduced motion or data saver: shows the poster with a play button instead.
 * - Small play/pause button in the corner (keyboard accessible).
 */
export function InViewVideo({ src, poster, label, className }: { src: string; poster: string; label: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const saveData = useSaveData();
  const autoOk = !reduce && !saveData;
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [user, setUser] = useState<"none" | "play" | "pause">("none");
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px 0px" });
    const seeObs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    nearObs.observe(el);
    seeObs.observe(el);
    return () => {
      nearObs.disconnect();
      seeObs.disconnect();
    };
  }, []);

  const loaded = (near && autoOk) || user === "play";
  const shouldPlay = loaded && visible && (user === "play" || (user === "none" && autoOk));

  useEffect(() => {
    const v = video.current;
    if (!v || !loaded) return;
    if (shouldPlay && v.paused) v.play().catch(() => setPlaying(false));
    if (!shouldPlay && !v.paused) v.pause();
  }, [loaded, shouldPlay]);

  return (
    <div ref={box} className="absolute inset-0">
      <video
        ref={video}
        src={loaded ? src : undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={cn("h-full w-full object-cover", className)}
      />
      <button
        type="button"
        onClick={() => setUser(playing ? "pause" : "play")}
        aria-label={playing ? `Pause ${label}` : `Play ${label}`}
        className="absolute right-3 bottom-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0B1B3F] transition-colors hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
      >
        <Icon name={playing ? "pause" : "play"} className={cn("h-4 w-4", !playing && "ml-0.5")} />
      </button>
    </div>
  );
}
