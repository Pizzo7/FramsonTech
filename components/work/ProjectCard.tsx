"use client";

import Image from "next/image";
import { ArrowRight, Globe } from "lucide-react";
import { isFilled, type Project } from "@/data/projects";
import { cn } from "@/lib/cn";
import { TiltCard } from "@/components/ui/TiltCard";
import { ScrollVideo } from "@/components/ui/ScrollVideo";

/**
 * Project card (tilts towards the mouse for depth): edge-to-edge 16:9 thumbnail on navy, then title, description
 * and a footer row ("View project" + optional live-demo globe button).
 *
 * A project with a video plays it by itself when scrolled to (ScrollVideo); tapping
 * it pauses. A project without one shows its picture, and tapping opens the popup.
 */
export function ProjectCard({
  project: p,
  onOpen,
  headingLevel = "h3",
}: {
  project: Project;
  onOpen: () => void;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const fit = p.thumbFit === "contain" ? "object-contain" : "object-cover";
  const pos = p.thumbPosition ?? "center top";
  const hasDesc = isFilled(p.description);

  return (
    <TiltCard strength={4} lift={6} className="rounded-2xl">
    <article
      aria-labelledby={`project-${p.id}`}
      className={cn(
        "group/card flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(11,27,63,0.06),0_10px_20px_-12px_rgba(11,27,63,0.18)] transition-[box-shadow,border-color] duration-200 hover:border-brand/40 hover:shadow-[0_8px_18px_-10px_rgba(11,27,63,0.22),0_28px_48px_-24px_rgba(11,27,63,0.40)] motion-reduce:transition-none",
      )}
    >
      {/* Thumbnail: 16:9, edge to edge, on navy. Cropping per project (thumbFit / thumbPosition). */}
      <div className="relative aspect-video w-full shrink-0 bg-navy">
        {p.video ? (
          <ScrollVideo fill src={p.video} poster={p.poster} label={`${p.name} video`} fit={p.thumbFit === "contain" ? "contain" : "cover"} position={pos} />
        ) : (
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
