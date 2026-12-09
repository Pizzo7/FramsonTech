"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Globe, Pause, Play } from "lucide-react";
import { isFilled, type Project } from "@/data/projects";
import { cn } from "@/lib/cn";
import { TiltCard } from "@/components/ui/TiltCard";

/**
 * Project card (tilts towards the mouse for depth): edge-to-edge 16:9 thumbnail on navy, then title, description
 * and a footer row ("View project" + optional live-demo globe button).
 *
 * Video: muted, loop, playsInline, preload="none", poster. The file is not even
 * attached until the card is near the screen. Desktop: plays on hover or keyboard
 * focus. Touch: only the card most in view plays (`active`). Pauses off-screen.
 * No autoplay with reduced motion / data saver (the play badge still works).
 */
export function ProjectCard({
  project: p,
  touch,
  autoplay,
  active,
  onRatio,
  onOpen,
  headingLevel = "h3",
}: {
  project: Project;
  touch: boolean;
  autoplay: boolean;
  active: boolean;
  onRatio: (id: string, ratio: number) => void;
  onOpen: () => void;
  headingLevel?: "h2" | "h3";
}) {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);
  const [user, setUser] = useState<"none" | "play" | "pause">("none");
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px 0px" });
    const seeObs = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        onRatio(p.id, e.isIntersecting ? e.intersectionRatio : 0);
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    nearObs.observe(el);
    seeObs.observe(el);
    return () => {
      nearObs.disconnect();
      seeObs.disconnect();
    };
  }, [p.id, onRatio]);

  const wants = user === "play" || (user === "none" && autoplay && (touch ? active : hover));
  const shouldPlay = !!p.video && near && visible && wants;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (shouldPlay && v.paused) v.play().catch(() => {});
    if (!shouldPlay && !v.paused) v.pause();
  }, [shouldPlay]);

  const Heading = headingLevel;
  const fit = p.thumbFit === "contain" ? "object-contain" : "object-cover";
  const pos = p.thumbPosition ?? "center top";
  const hasDesc = isFilled(p.description);

  return (
    <TiltCard strength={4} lift={6} className="rounded-2xl">
    <article
      ref={cardRef}
      aria-labelledby={`project-${p.id}`}
      className={cn(
        "group/card flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(11,27,63,0.06),0_10px_20px_-12px_rgba(11,27,63,0.18)] transition-[box-shadow,border-color] duration-200 hover:border-brand/40 hover:shadow-[0_8px_18px_-10px_rgba(11,27,63,0.22),0_28px_48px_-24px_rgba(11,27,63,0.40)] motion-reduce:transition-none",
      )}
      onMouseEnter={() => !touch && setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => !touch && setHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHover(false)}
    >
      {/* Thumbnail: 16:9, edge to edge, on navy. Cropping per project (thumbFit / thumbPosition). Click opens the popup. */}
      <div className="relative aspect-video w-full shrink-0 bg-navy">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${p.name}`}
          className="absolute inset-0 block cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        >
          <Image
            src={p.poster}
            alt={`${p.name} screens`}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className={fit}
            style={{ objectPosition: pos }}
          />
          {p.video && (
            <video
              ref={videoRef}
              src={near ? p.video : undefined}
              poster={p.poster}
              muted
              loop
              playsInline
              preload="none"
              disablePictureInPicture
              aria-hidden="true"
              tabIndex={-1}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              style={{ objectPosition: pos }}
              className={cn("absolute inset-0 h-full w-full transition-opacity duration-300", fit, playing ? "opacity-100" : "opacity-0")}
            />
          )}
        </button>

        {p.video && (
          <button
            type="button"
            onClick={() => setUser(playing ? "pause" : "play")}
            aria-label={playing ? `Pause ${p.name} video` : `Play ${p.name} video`}
            className="absolute right-3 bottom-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-navy shadow-[0_1px_4px_rgba(11,27,63,0.25)] transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {playing ? <Pause aria-hidden="true" className="h-4 w-4" fill="currentColor" /> : <Play aria-hidden="true" className="ml-0.5 h-4 w-4" fill="currentColor" />}
          </button>
        )}
      </div>

      {/* Text */}
      <div className="flex flex-1 flex-col p-5">
        <Heading id={`project-${p.id}`} className="text-xl leading-tight font-bold text-navy">
          {p.name}
        </Heading>
        {hasDesc && (
          <p className="mt-1 line-clamp-2 text-[14.5px] leading-normal text-muted">
            {p.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm font-bold text-brand hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            View project<span className="sr-only">: {p.name}</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover/card:translate-x-0.5" />
          </button>
          {isFilled(p.demo) && (
            <a
              href={p.demo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open live demo"
              title={`${p.name} live demo (opens in a new tab)`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-white text-navy transition-colors hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <Globe aria-hidden="true" className="h-5 w-5" />
            </a>
          )}
        </div>
      </div>
    </article>
    </TiltCard>
  );
}
