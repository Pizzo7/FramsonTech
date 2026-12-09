"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Globe, Pause, Play } from "lucide-react";
import { isFilled, type Project } from "@/data/projects";
import { cn } from "@/lib/cn";

/**
 * Project card: edge-to-edge 2:1 thumbnail on navy, then title, description
 * and a footer row ("View project" + optional live-demo globe button).
 *
 * Video: muted, loop, playsInline, preload="none", poster. The file is not even
 * attached until the card is near the screen. Desktop: plays on hover or keyboard
 * focus. Touch: only the card most in view plays (`active`). Pauses off-screen.
 * No autoplay with reduced motion / data saver (the play badge still works).
 */
export function ProjectCard({
  project: p,
  wide = false,
  touch,
  autoplay,
  active,
  onRatio,
  onOpen,
  headingLevel = "h3",
}: {
  project: Project;
  wide?: boolean;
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
  const hasDesc = isFilled(p.description);

  return (
    <article
      ref={cardRef}
      aria-labelledby={`project-${p.id}`}
      className={cn(
        "group/card flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_8px_24px_rgba(11,27,63,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        wide && "lg:grid lg:grid-cols-2",
      )}
      onMouseEnter={() => !touch && setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => !touch && setHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHover(false)}
    >
      {/* Thumbnail: 2:1, edge to edge, on navy (the popup shows the full picture). Click opens the popup. */}
      <div className="relative aspect-[2/1] w-full shrink-0 bg-navy">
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
            sizes={wide ? "(min-width: 1024px) 550px, (min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 540px, 100vw"}
            className="object-cover object-center"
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
              className={cn("absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300", playing ? "opacity-100" : "opacity-0")}
            />
          )}
        </button>

        {p.video && (
          <button
            type="button"
            onClick={() => setUser(playing ? "pause" : "play")}
            aria-label={playing ? `Pause ${p.name} video` : `Play ${p.name} video`}
            className="absolute right-3 bottom-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-navy shadow-[0_1px_4px_rgba(11,27,63,0.25)] transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {playing ? <Pause aria-hidden="true" className="h-4 w-4" fill="currentColor" /> : <Play aria-hidden="true" className="ml-0.5 h-4 w-4" fill="currentColor" />}
          </button>
        )}
      </div>

      {/* Text */}
      <div className="flex flex-1 flex-col px-5 pt-4 pb-3">
        <Heading id={`project-${p.id}`} className="text-xl leading-tight font-bold text-navy">
          {p.name}
        </Heading>
        {hasDesc && (
          <p className={cn("mt-1 text-[15px] leading-normal text-muted", wide ? "line-clamp-2 lg:line-clamp-3" : "line-clamp-2")}>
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
  );
}
