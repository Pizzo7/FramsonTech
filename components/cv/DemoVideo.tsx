"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useMediaQuery, useSaveData } from "@/lib/use-browser";

/**
 * Muted looping demo video.
 * - The file is not requested until the card is near the screen.
 * - Plays while on screen, pauses when it leaves.
 * - No autoplay with reduced motion or data saver: poster + play button instead.
 * - Corner button (keyboard) and tapping the video both toggle play/pause.
 * `onDark` swaps the light border for a subtle one on navy backgrounds.
 */
export function DemoVideo({
  src,
  poster,
  label,
  description,
  onDark = false,
}: {
  src: string;
  poster: string;
  label: string;
  description: string;
  onDark?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const descId = useId();

  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const saveData = useSaveData();
  const autoOk = !reduceMotion && !saveData; // may autoplay
  const [near, setNear] = useState(false); // card is close to the screen
  const [visible, setVisible] = useState(false); // card is actually on screen
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [wantPlay, setWantPlay] = useState(false); // user pressed play before the file was attached

  // Two observers: one with a margin to start loading early, one to play/pause.
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      setVisible(true);
      return;
    }
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px 0px" });
    const seeObs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    nearObs.observe(el);
    seeObs.observe(el);
    return () => {
      nearObs.disconnect();
      seeObs.disconnect();
    };
  }, []);

  // Attach the file only when it is near the screen and will actually be used.
  // (`near` and `wantPlay` never go back to false, so once loaded it stays loaded.)
  const loaded = (near && autoOk) || wantPlay;

  // Play when on screen, pause when it leaves.
  useEffect(() => {
    const v = video.current;
    if (!v || !loaded) return;
    const shouldPlay = visible && !userPaused && (autoOk || wantPlay);
    if (shouldPlay && v.paused) v.play().catch(() => setPlaying(false));
    if (!shouldPlay && !v.paused) v.pause();
  }, [loaded, visible, userPaused, autoOk, wantPlay]);

  const toggle = () => {
    const v = video.current;
    if (playing && v) {
      setUserPaused(true);
      v.pause();
    } else {
      setUserPaused(false);
      setWantPlay(true);
      if (v && loaded) v.play().catch(() => setPlaying(false));
    }
  };

  return (
    <div
      ref={box}
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-[16px] border bg-[#0B1B3F]",
        onDark ? "border-white/15" : "border-[#E2E8F0]",
      )}
    >
      <video
        ref={video}
        src={loaded ? src : undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        aria-describedby={descId}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={toggle}
        className="h-full w-full cursor-pointer object-cover"
      />
      <p id={descId} className="sr-only">
        {description}
      </p>

      {/* Large play sign while stopped (visual only; the corner button is the control). */}
      {!playing && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0B1B3F] text-white"
        >
          <Icon name="play" className="ml-0.5 h-6 w-6" />
        </span>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause demo video" : "Play demo video"}
        className="absolute right-3 bottom-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-navy transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Icon name={playing ? "pause" : "play"} className="h-5 w-5" />
      </button>
    </div>
  );
}
