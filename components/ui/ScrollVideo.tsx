"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useMediaQuery, usePostersOnly, useTabVisible } from "@/lib/use-browser";
import { cn } from "@/lib/cn";

/** Start downloading the video when it is this close to the screen. */
const LOAD_MARGIN = "600px";
/** Drop the video (to free memory) when it is further away than this. */
const UNLOAD_MARGIN = "1200px";
/** Give up on a video that is not ready to play after this long. */
const READY_TIMEOUT = 8000;
/** At most this many videos play at the same time. */
const MAX_PLAYING = 3;

const playingNow = new Set<symbol>();
const slotListeners = new Set<() => void>();
function takeSlot(id: symbol) {
  if (playingNow.has(id)) return true;
  if (playingNow.size >= MAX_PLAYING) return false;
  playingNow.add(id);
  return true;
}
function freeSlot(id: symbol) {
  if (playingNow.delete(id)) slotListeners.forEach((f) => f());
}

/**
 * The site's one video component. Muted, looping, no controls: it plays by itself
 * while it is on screen and pauses when it leaves.
 *
 * What the visitor sees, in order: a navy box (space reserved, nothing jumps) →
 * a pulsing skeleton until the poster loads → the poster → the video, faded in
 * on top once it can play. If anything goes wrong the poster simply stays.
 *
 * - The video file is only attached within 600px of the screen (just its first
 *   few KB), downloaded in full once it is on screen, and dropped beyond 1200px.
 * - It plays when both "visible" (at least `playRatio` on screen) and "ready"
 *   (canplay) are true, whichever comes last. A refused or interrupted play() is
 *   tried again on the next canplay, the next time it comes into view, and on
 *   the first touch or scroll.
 * - No video at all with reduced motion, data saver or a 2G connection.
 * - Not ready within 8s, stalled or broken: back to the poster. One more try when
 *   it comes into view again, and one when the device goes back online.
 *
 * By default it is a box of the given `aspect`. `fill` covers a positioned parent.
 * `active={false}` keeps it paused; `allowLoad={false}` keeps it on the poster.
 */
export function ScrollVideo({
  src,
  poster,
  label,
  description,
  active = true,
  allowLoad = true,
  playRatio = 0.5,
  fill = false,
  aspect = "16/9",
  fit = "cover",
  position,
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  className,
  videoClassName,
}: {
  src: string;
  poster: string | null;
  label: string;
  description?: string;
  active?: boolean;
  allowLoad?: boolean;
  /** Share of the video that must be on screen before it plays. */
  playRatio?: number;
  fill?: boolean;
  aspect?: "16/9" | "16/10";
  fit?: "cover" | "contain";
  /** CSS object-position, e.g. "left top". */
  position?: string;
  /** Load the poster straight away (the first video on the page). */
  priority?: boolean;
  sizes?: string;
  className?: string;
  videoClassName?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [id] = useState(() => Symbol("video"));
  const descId = useId();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const postersOnly = usePostersOnly();
  const tabVisible = useTabVisible();
  const mayLoad = allowLoad && !reduceMotion && !postersOnly;

  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  /** Any part of it on screen (the whole file is only downloaded then). */
  const [onScreen, setOnScreen] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [refused, setRefused] = useState(false);
  const [posterLoaded, setPosterLoaded] = useState(false);
  /** Bumped to run the play check again. */
  const [kick, setKick] = useState(0);
  const failedNow = useRef(false);
  const retries = useRef({ view: false, online: false });
  const wasVisible = useRef(false);
  /** Has the current file ever been ready to play? (Buffering later is not a failure.) */
  const everReady = useRef(false);

  const fail = useCallback(() => {
    failedNow.current = true;
    setFailed(true);
  }, []);
  const retry = useCallback(() => {
    failedNow.current = false;
    setFailed(false);
  }, []);

  // React does not reliably put `muted` on the element, and iOS only autoplays muted video.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.setAttribute("webkit-playsinline", "");
  }, []);

  // Three observers that keep watching for as long as the video is on the page.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: LOAD_MARGIN });
    const unload = new IntersectionObserver(([e]) => !e.isIntersecting && setNear(false), { rootMargin: UNLOAD_MARGIN });
    const seen = new IntersectionObserver(
      ([e]) => {
        const now = e.isIntersecting && e.intersectionRatio >= playRatio - 0.01;
        if (now && !wasVisible.current) {
          // Came into view: one more try after a failure.
          if (failedNow.current && !retries.current.view) {
            retries.current.view = true;
            retry();
          }
          setKick((k) => k + 1);
        }
        wasVisible.current = now;
        setVisible(now);
        setOnScreen(e.isIntersecting);
      },
      { threshold: [0, playRatio, 1] },
    );
    load.observe(el);
    unload.observe(el);
    seen.observe(el);
    return () => {
      load.disconnect();
      unload.disconnect();
      seen.disconnect();
    };
  }, [playRatio, retry]);

  // One more try when the device comes back online.
  useEffect(() => {
    const onOnline = () => {
      if (!failedNow.current || retries.current.online) return;
      retries.current.online = true;
      retry();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [retry]);

  // Attach the file when near, drop it when far away (or after a failure).
  // Near but not yet on screen, only its first few KB (size, length) are fetched.
  const wantFile = mayLoad && near && !failed;
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (wantFile) {
      if (v.getAttribute("src") === src) return;
      v.preload = "metadata";
      v.src = src;
      return;
    }
    if (v.hasAttribute("src")) {
      v.pause();
      v.removeAttribute("src");
      v.preload = "none";
      v.load(); // frees the memory; fires "emptied"
    }
  }, [wantFile, src]);

  // On screen: download the rest. Not ready within 8s: back to the poster.
  const wantFull = wantFile && onScreen;
  useEffect(() => {
    const v = video.current;
    if (!v || !wantFull) return;
    v.preload = "auto";
    if (everReady.current) return;
    const timer = setTimeout(() => !everReady.current && fail(), READY_TIMEOUT);
    return () => clearTimeout(timer);
  }, [wantFull, fail]);

  // Another video stopped: maybe this one may play now.
  useEffect(() => {
    const onSlot = () => setKick((k) => k + 1);
    slotListeners.add(onSlot);
    return () => {
      slotListeners.delete(onSlot);
      freeSlot(id);
    };
  }, [id]);

  // Play when visible and ready, whichever happened last.
  const shouldPlay = ready && visible && active && tabVisible && mayLoad;
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!shouldPlay || !takeSlot(id)) {
      if (!shouldPlay) freeSlot(id);
      v.pause();
      return;
    }
    let current = true;
    v.muted = true;
    v.play()
      .then(() => current && setRefused(false))
      .catch(() => {
        if (!current) return;
        freeSlot(id);
        setRefused(true);
      });
    return () => {
      current = false;
    };
  }, [shouldPlay, kick, id]);

  // Refused: try again on the first touch or scroll.
  useEffect(() => {
    if (!refused) return;
    const again = () => setKick((k) => k + 1);
    const events = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
    events.forEach((t) => window.addEventListener(t, again, { once: true, passive: true }));
    return () => events.forEach((t) => window.removeEventListener(t, again));
  }, [refused]);

  const showVideo = ready && !refused && !failed;
  const fitClass = fit === "contain" ? "object-contain" : "object-cover";

  return (
    <div
      ref={box}
      data-scroll-video
      data-state={showVideo ? "video" : posterLoaded ? "poster" : "skeleton"}
      className={cn("overflow-hidden bg-navy", fill ? "absolute inset-0" : cn("relative w-full", aspect === "16/10" ? "aspect-[16/10]" : "aspect-video"), className)}
    >
      {!posterLoaded && <div aria-hidden="true" data-skeleton className="media-skeleton absolute inset-0" />}
      {poster && (
        <Image
          src={poster}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          draggable={false}
          onLoad={() => setPosterLoaded(true)}
          style={{ objectPosition: position }}
          className={cn(fitClass, "transition-opacity duration-200", posterLoaded ? "opacity-100" : "opacity-0")}
        />
      )}
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        tabIndex={-1}
        aria-label={label}
        aria-describedby={description ? descId : undefined}
        onCanPlay={() => {
          everReady.current = true;
          setReady(true);
          setKick((k) => k + 1);
        }}
        // Stalling before it was ever ready counts as a failure; once playing, the last frame just stays.
        onStalled={() => wantFull && !everReady.current && fail()}
        onError={(e) => e.currentTarget.hasAttribute("src") && fail()}
        onEmptied={() => {
          everReady.current = false;
          setReady(false);
        }}
        style={{ objectPosition: position }}
        className={cn("absolute inset-0 h-full w-full transition-opacity duration-250", fitClass, showVideo ? "opacity-100" : "opacity-0", videoClassName)}
      />
      {description && (
        <p id={descId} className="sr-only">
          {description}
        </p>
      )}
    </div>
  );
}
