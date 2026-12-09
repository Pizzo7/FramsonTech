"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { VideoModal, type ModalVideo } from "@/components/ui/VideoModal";
import { useMediaQuery, useSaveData, useTabVisible } from "@/lib/use-browser";
import { cn } from "@/lib/cn";

export type ServiceCardData = {
  slug: string;
  title: string;
  summary: string;
  points: string[];
  video: string;
  poster: string | null;
};

/**
 * Who plays?
 * - Desktop (mouse): the card under the mouse or with keyboard focus.
 * - Touch screens: only the card that is most visible on screen.
 * - Nothing plays off-screen, in a hidden tab, or while the popup is open.
 * - Reduced motion or data saver: never autoplays (poster + play button).
 */
export function ServicesGrid({ items }: { items: ServiceCardData[] }) {
  const reduce = useReducedMotion() ?? false;
  const saveData = useSaveData();
  const isTouch = useMediaQuery("(hover: none), (pointer: coarse)");
  const tabVisible = useTabVisible();
  const autoplayAllowed = !reduce && !saveData;

  const [hovered, setHovered] = useState<string | null>(null);
  const [mostVisible, setMostVisible] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalVideo | null>(null);
  const ratios = useRef(new Map<string, number>());

  const reportVisibility = useCallback((slug: string, ratio: number) => {
    ratios.current.set(slug, ratio);
    let best: string | null = null;
    let bestRatio = 0.35; // must be at least about a third on screen
    ratios.current.forEach((r, s) => {
      if (r > bestRatio) {
        best = s;
        bestRatio = r;
      }
    });
    setMostVisible(best);
  }, []);

  const activeSlug = isTouch ? mostVisible : hovered;

  return (
    <>
      <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:gap-8">
        {items.map((item, i) => (
          <li key={item.slug} className={cn(i === 4 && "md:col-span-2")}>
            <ServiceCard
              item={item}
              index={i}
              wide={i === 4}
              active={activeSlug === item.slug}
              autoplayAllowed={autoplayAllowed}
              canPlay={tabVisible && !modal}
              onHoverChange={(on) => setHovered((cur) => (on ? item.slug : cur === item.slug ? null : cur))}
              onVisibility={reportVisibility}
              onOpen={() => setModal({ src: item.video, title: item.title, poster: item.poster })}
            />
          </li>
        ))}
      </ul>
      <VideoModal video={modal} onClose={() => setModal(null)} />
    </>
  );
}

function ServiceCard({
  item,
  index,
  wide,
  active,
  autoplayAllowed,
  canPlay,
  onHoverChange,
  onVisibility,
  onOpen,
}: {
  item: ServiceCardData;
  index: number;
  wide: boolean;
  active: boolean;
  autoplayAllowed: boolean;
  canPlay: boolean;
  onHoverChange: (on: boolean) => void;
  onVisibility: (slug: string, ratio: number) => void;
  onOpen: () => void;
}) {
  const reduce = useReducedMotion();
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [userPlay, setUserPlay] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const shouldPlay = canPlay && inView && (userPlay || (autoplayAllowed && active && !userPaused));

  // The video file is only attached the first time this card needs to play.
  if (shouldPlay && !loaded) setLoaded(true);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !loaded) return;
    if (shouldPlay) v.play().catch(() => {});
    else v.pause();
  }, [shouldPlay, loaded]);

  // Track how much of the video is on screen.
  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        onVisibility(item.slug, e.isIntersecting ? e.intersectionRatio : 0);
      },
      { threshold: [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [item.slug, onVisibility]);

  function togglePlay() {
    if (isPlaying) {
      setUserPaused(true);
      setUserPlay(false);
    } else {
      setUserPaused(false);
      setUserPlay(true);
    }
  }

  /* 3D tilt (mouse only) */
  /* Gentle 3D tilt towards the mouse (never on touch or reduced motion) */
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const strength = wide ? 2.5 : 5;
  const spring = { stiffness: 200, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [strength, -strength]), spring);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-strength, strength]), spring);
  function onPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  }

  const titleId = `svc-${item.slug}-title`;
  const showBigPlay = !autoplayAllowed && !isPlaying;

  return (
    <motion.div
      className="h-full [perspective:1200px]"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: (index % 2) * 0.1 }}
    >
      <motion.article
        aria-labelledby={titleId}
        onPointerEnter={(e) => e.pointerType === "mouse" && onHoverChange(true)}
        onPointerMove={onPointerMove}
        onPointerLeave={(e) => {
          x.set(0);
          y.set(0);
          if (e.pointerType === "mouse") onHoverChange(false);
        }}
        onFocus={() => onHoverChange(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) onHoverChange(false);
        }}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={reduce ? undefined : { y: -6 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className={cn(
          "group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition-shadow duration-300 hover:shadow-lift",
          wide && "lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-center",
        )}
      >
        {/* Video (16:9). Tap or click opens a larger version with controls. */}
        <div ref={mediaRef} className="relative aspect-video w-full shrink-0 overflow-hidden bg-navy">
          <button
            type="button"
            onClick={onOpen}
            className="absolute inset-0 h-full w-full cursor-zoom-in"
            aria-label={`Open ${item.title} video in a larger player`}
          >
            <video
              ref={videoRef}
              src={loaded ? item.video : undefined}
              muted
              loop
              playsInline
              preload="none"
              disablePictureInPicture
              tabIndex={-1}
              aria-hidden="true"
              onPlaying={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            />
            {/* Poster on top until the video is actually playing (lazy, optimised image). */}
            {item.poster ? (
              <Image
                src={item.poster}
                alt=""
                fill
                sizes={wide ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                className={cn(
                  "pointer-events-none object-contain transition-opacity duration-500",
                  isPlaying ? "opacity-0" : "opacity-100",
                )}
              />
            ) : (
              <span
                className={cn(
                  "pointer-events-none absolute inset-0 bg-navy transition-opacity duration-500",
                  isPlaying ? "opacity-0" : "opacity-100",
                )}
              />
            )}
            {showBigPlay && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-navy/15">
                <span className="flex h-12 w-12 items-center justify-center rounded-btn bg-white text-brand shadow-soft">
                  <Icon name="play" className="ml-1 h-6 w-6" />
                </span>
              </span>
            )}
          </button>

          {/* Small pause/play control */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? `Pause ${item.title} video` : `Play ${item.title} video`}
            className="absolute right-3 bottom-3 z-10 flex h-9 w-9 items-center justify-center rounded-btn border border-line bg-white text-navy shadow-soft transition-colors hover:text-brand"
          >
            {isPlaying ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <Icon name="play" className="ml-0.5 h-4 w-4" />
            )}
          </button>
        </div>

        {/* Text */}
        {/* Text: 20px padding on mobile, 28px on desktop */}
        <div className="flex flex-1 flex-col p-5 md:p-7">
          <h3 id={titleId} className="text-xl leading-snug font-bold tracking-tight text-navy sm:text-[1.35rem]">
            {item.title}
          </h3>
          <p className="mt-3 line-clamp-3 leading-relaxed text-muted">{item.summary}</p>
          <ul className="mt-5 space-y-2.5">
            {item.points.map((p) => (
              <li key={p} className="flex items-start gap-3 leading-6 text-navy">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center text-navy">
                  <Icon name="check" className="h-3.5 w-3.5" />
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.article>
    </motion.div>
  );
}
