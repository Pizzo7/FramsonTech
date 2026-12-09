"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { isFilled, type Project } from "@/data/projects";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { BrowserFrame } from "./BrowserFrame";

/**
 * One project card: media in a browser frame + text.
 * Video: muted, loop, inline, poster, preload="none". On desktop it plays on hover
 * or keyboard focus; on touch screens only the card most in view plays (`active`).
 * Pauses off-screen. No autoplay when `autoplay` is false (reduced motion / data saver),
 * but the small play button still works. Clicking the media opens the large view.
 */
export function ProjectCard({
  project: p,
  featured = false,
  touch,
  autoplay,
  active,
  onRatio,
  onOpen,
  headingLevel = "h3",
}: {
  project: Project;
  featured?: boolean;
  touch: boolean;
  autoplay: boolean;
  active: boolean;
  onRatio: (id: string, ratio: number) => void;
  onOpen: () => void;
  headingLevel?: "h2" | "h3";
}) {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const [user, setUser] = useState<"none" | "play" | "pause">("none");
  const [playing, setPlaying] = useState(false);

  // How much of the card is on screen (for touch "most in view" and off-screen pause).
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        onRatio(p.id, e.isIntersecting ? e.intersectionRatio : 0);
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [p.id, onRatio]);

  const wants = user === "play" || (user === "none" && autoplay && (touch ? active : hover));
  const shouldPlay = !!p.video && visible && wants;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (shouldPlay && v.paused) v.play().catch(() => {});
    if (!shouldPlay && !v.paused) v.pause();
  }, [shouldPlay]);

  const Heading = headingLevel;
  const features = p.features.filter(isFilled).slice(0, 6);
  const chips = [...(p.chips ?? []), ...(p.tags ?? [])].filter(isFilled);
  const fit = p.fit === "contain" ? "object-contain" : "object-cover";

  return (
    <article
      ref={cardRef}
      aria-labelledby={`project-${p.id}`}
      className={cn(
        "group/card flex h-full flex-col overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(11,27,63,0.05)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_2px_4px_rgba(11,27,63,0.06),0_12px_28px_-12px_rgba(11,27,63,0.22)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        featured && "lg:grid lg:grid-cols-[55%_1fr] lg:items-center",
      )}
    >
      {/* Media */}
      <div
        className="relative bg-[#F4F8FF] p-4 sm:p-6 lg:h-full lg:content-center"
        onMouseEnter={() => !touch && setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => !touch && setHover(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHover(false)}
      >
        <div className="relative">
          <button
            type="button"
            onClick={onOpen}
            aria-label={`View ${p.name} full size`}
            className="block w-full cursor-zoom-in rounded-[12px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            <BrowserFrame name={p.name}>
              {p.video ? (
                <video
                  ref={videoRef}
                  src={p.video}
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
                  className={cn("absolute inset-0 h-full w-full", fit)}
                />
              ) : (
                <Image src={p.poster} alt="" fill sizes={featured ? "(min-width: 1024px) 600px, 100vw" : "(min-width: 768px) 520px, 100vw"} className={fit} />
              )}
            </BrowserFrame>
          </button>

          {p.video && (
            <button
              type="button"
              onClick={() => setUser(playing ? "pause" : "play")}
              aria-label={playing ? `Pause ${p.name} video` : `Play ${p.name} video`}
              className="absolute right-3 bottom-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0B1B3F] transition-colors hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <Icon name={playing ? "pause" : "play"} className={cn("h-4 w-4", !playing && "ml-0.5")} />
            </button>
          )}
        </div>
      </div>

      {/* Text */}
      <div className={cn("flex flex-1 flex-col p-6 sm:p-7", featured && "lg:p-10")}>
        <p className="text-xs font-semibold tracking-[0.12em] text-[#1D4ED8] uppercase">{p.category}</p>
        <Heading id={`project-${p.id}`} className={cn("mt-2 font-bold tracking-tight text-[#0B1B3F]", featured ? "text-[24px] sm:text-[28px]" : "text-[24px]")}>
          {p.name}
        </Heading>
        {isFilled(p.description) && (
          <p className={cn("mt-3 leading-relaxed text-[#475569]", featured ? "line-clamp-4" : "line-clamp-3")}>{p.description}</p>
        )}

        {features.length > 0 && (
          <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm leading-5 text-[#0B1B3F]">
                <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                {f}
              </li>
            ))}
          </ul>
        )}

        {chips.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tags">
            {chips.map((c) => (
              <li key={c} className="rounded-full border border-[#E2E8F0] bg-[#F4F8FF] px-3 py-1 text-xs font-medium text-[#0B1B3F]">
                {c}
              </li>
            ))}
          </ul>
        )}

        {isFilled(p.role) && <p className="mt-5 text-sm text-[#475569]">Our role: {p.role}</p>}

        {isFilled(p.demo) && (
          <div className="mt-auto pt-6">
            <a
              href={p.demo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${p.name} demo (opens in a new tab)`}
              className="inline-flex items-center gap-1.5 rounded-[4px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              View demo
              <Icon name="arrow" className="h-4 w-4" />
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
