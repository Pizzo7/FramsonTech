"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useMediaQuery, useSaveData, useTabVisible } from "@/lib/use-browser";
import { cn } from "@/lib/cn";

/** Start downloading when the video is this close to the screen. */
const LOAD_MARGIN = "600px";
/** Play when at least half of it is visible (ignoring the bottom 10% of the screen). */
const PLAY_RATIO = 0.5;
const PLAY_MARGIN = "0px 0px -10% 0px";

/**
 * The site's one video component: muted, looping, plays by itself when scrolled to.
 * - The file is only requested when the video is near the screen.
 * - Plays when half visible; pauses when scrolled away or the tab is hidden.
 * - If the browser blocks autoplay, or the visitor asked for reduced motion or
 *   data saving, the poster shows with a big play button instead.
 * - Tap the video, or use the corner button, to pause and play.
 *
 * By default it is a 16:9 box. `fill` makes it cover its (positioned) parent.
 * `active={false}` keeps it paused, e.g. for cards behind the front of a stack.
 */
export function ScrollVideo({
  src,
  poster,
  label,
  description,
  active = true,
  fill = false,
  fit = "cover",
  position,
  className,
  videoClassName,
}: {
  src: string;
  poster: string | null;
  label: string;
  description?: string;
  active?: boolean;
  fill?: boolean;
  fit?: "cover" | "contain";
  /** CSS object-position, e.g. "left top". */
  position?: string;
  className?: string;
  videoClassName?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const descId = useId();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const saveData = useSaveData();
  const tabVisible = useTabVisible();
  const autoOk = !reduceMotion && !saveData;

  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [choice, setChoice] = useState<"auto" | "play" | "pause">("auto");
  const [playing, setPlaying] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  // React does not reliably put `muted` on the element, and iOS only autoplays muted video.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.setAttribute("webkit-playsinline", "");
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const nearby = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        nearby.disconnect();
      },
      { rootMargin: LOAD_MARGIN },
    );
    const onScreen = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting && e.intersectionRatio >= PLAY_RATIO - 0.01);
        if (!e.isIntersecting) video.current?.pause();
      },
      { threshold: [0, PLAY_RATIO], rootMargin: PLAY_MARGIN },
    );
    nearby.observe(el);
    onScreen.observe(el);
    return () => {
      nearby.disconnect();
      onScreen.disconnect();
    };
  }, []);

  const load = (near && autoOk) || choice === "play";
  const shouldPlay = load && inView && active && tabVisible && (choice === "play" || (choice === "auto" && autoOk));

  // The src is set here, not in the markup, so a tap can attach it and play in the same gesture.
  function attach(v: HTMLVideoElement) {
    if (v.getAttribute("src") !== src) v.src = src;
  }
  function start(v: HTMLVideoElement) {
    v.muted = true;
    v.play().catch((error: Error) => {
      // AbortError only means we paused it again before it started.
      if (error.name !== "AbortError") setNeedsTap(true);
    });
  }

  useEffect(() => {
    const v = video.current;
    if (v && load && v.getAttribute("src") !== src) v.src = src;
  }, [load, src]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (shouldPlay) start(v);
    else v.pause();
  }, [shouldPlay]);

  function toggle() {
    const v = video.current;
    if (!v) return;
    if (!v.paused) {
      setChoice("pause");
      v.pause();
    } else {
      setChoice("play");
      attach(v);
      start(v);
    }
  }

  const showBigButton = !playing && (needsTap || !autoOk || choice === "pause");

  return (
    <div ref={box} data-scroll-video className={cn("overflow-hidden bg-navy", fill ? "absolute inset-0" : "relative aspect-video w-full", className)}>
      <video
        ref={video}
        poster={poster ?? undefined}
        muted
        loop
        playsInline
        preload="metadata"
        disablePictureInPicture
        aria-label={label}
        aria-describedby={description ? descId : undefined}
        onPlay={() => {
          setPlaying(true);
          setNeedsTap(false);
        }}
        onPause={() => setPlaying(false)}
        // A swipe (on the card stack) cancels the click, so it does not count as a tap.
        onClick={(e) => !e.defaultPrevented && toggle()}
        style={{ objectPosition: position }}
        className={cn("absolute inset-0 h-full w-full cursor-pointer", fit === "contain" ? "object-contain" : "object-cover", videoClassName)}
      />
      {description && (
        <p id={descId} className="sr-only">
          {description}
        </p>
      )}

      {showBigButton && (
        // For tapping and clicking; keyboard users have the corner button.
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          data-big-play
          onClick={(e) => !e.defaultPrevented && toggle()}
          className="absolute top-1/2 left-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-navy shadow-[0_6px_20px_rgba(11,27,63,0.35)]"
        >
          <Play className="ml-1 h-7 w-7" fill="currentColor" />
        </button>
      )}

      <button
        type="button"
        data-video-toggle
        onClick={(e) => !e.defaultPrevented && toggle()}
        aria-label={playing ? `Pause ${label}` : `Play ${label}`}
        className="absolute right-3 bottom-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-navy shadow-[0_1px_4px_rgba(11,27,63,0.25)] transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {playing ? <Pause aria-hidden="true" className="h-4 w-4" fill="currentColor" /> : <Play aria-hidden="true" className="ml-0.5 h-4 w-4" fill="currentColor" />}
      </button>
    </div>
  );
}
