"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { visibleProjects, type Project } from "@/data/projects";
import { Reveal } from "@/components/motion/Reveal";
import { useMediaQuery, useSaveData } from "@/lib/use-browser";
import { cn } from "@/lib/cn";
import { ProjectCard } from "./ProjectCard";
import { ProjectLightbox } from "./ProjectLightbox";

/**
 * "Selected Projects" on a soft blue background.
 * Home: first 4 visible projects + an outline "See all work" button.
 * /work: all projects, a category filter (only with 2+ categories), and a
 * navy "Want something like this? Let's talk" button.
 * Grid: 2 columns from 768px, 1 on mobile. With an odd number of cards, the last
 * one spans both columns on desktop (thumbnail left, text right).
 * Hidden when no project has show: true.
 */
export function ProjectShowcase({ variant }: { variant: "home" | "page" }) {
  const isPage = variant === "page";
  const all = useMemo(() => (isPage ? visibleProjects : visibleProjects.slice(0, 4)), [isPage]);
  const categories = useMemo(() => [...new Set(all.map((p) => p.category).filter((c): c is string => !!c))], [all]);
  const [filter, setFilter] = useState("All");
  const list = filter === "All" ? all : all.filter((p) => p.category === filter);

  const touch = useMediaQuery("(hover: none)");
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const saveData = useSaveData();
  const autoplay = !reduce && !saveData;

  // Touch screens: only the card most in view plays.
  const ratios = useRef(new Map<string, number>());
  const [activeId, setActiveId] = useState<string | null>(null);
  const onRatio = useCallback((id: string, r: number) => {
    ratios.current.set(id, r);
    let best: string | null = null;
    let max = 0.5;
    for (const [k, v] of ratios.current) if (v >= max) [best, max] = [k, v];
    setActiveId(best);
  }, []);

  const [open, setOpen] = useState<number | null>(null);

  if (all.length === 0) return null;

  const Title = isPage ? "h1" : "h2";
  const oddLast = list.length % 2 === 1 && list.length > 1;

  const card = (p: Project, i: number) => (
    <ProjectCard
      project={p}
      wide={oddLast && i === list.length - 1}
      touch={touch}
      autoplay={autoplay}
      active={activeId === p.id}
      onRatio={onRatio}
      onOpen={() => setOpen(i)}
      headingLevel={isPage ? "h2" : "h3"}
    />
  );

  return (
    <section aria-labelledby={`work-title-${variant}`} className={cn("bg-surface", isPage ? "page-top" : "py-10 md:py-12 lg:py-14")}>
      <div className="mx-auto w-full max-w-[1100px] px-5 md:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Our work</p>
          <Title id={`work-title-${variant}`} className="mt-3 text-3xl font-bold tracking-tight text-balance text-navy sm:text-4xl">
            Selected Projects
          </Title>
          <p className="mt-4 text-lg text-muted">Products designed and built by our founder and collaborators.</p>
        </div>

        {/* Filter (/work only, 2+ categories) */}
        {isPage && categories.length > 1 && (
          <div role="group" aria-label="Filter projects by category" className="mt-8 flex flex-wrap justify-center gap-2">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
                className={cn(
                  "min-h-10 cursor-pointer rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  filter === c ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:border-brand hover:text-brand",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Grid. `key` restarts the fade when the filter changes. */}
        <ul key={filter} className="mt-8 grid gap-5 md:grid-cols-2">
          {list.map((p, i) => (
            <li key={p.id} className={cn("h-full", oddLast && i === list.length - 1 && "lg:col-span-2")}>
              <Reveal duration={0.3} delay={i * 0.08} className="h-full">
                {card(p, i)}
              </Reveal>
            </li>
          ))}
        </ul>

        {/* Bottom action */}
        <div className="mt-8 flex justify-center">
          {isPage ? (
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn bg-navy px-6 py-3 text-[0.95rem] font-semibold text-white transition duration-200 hover:-translate-y-px hover:bg-[#16294f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Want something like this? Let&apos;s talk
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          ) : (
            <Link
              href="/work"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn border border-navy bg-white px-6 py-3 text-[0.95rem] font-semibold text-navy transition duration-200 hover:-translate-y-px hover:bg-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              See all work
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      <ProjectLightbox items={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </section>
  );
}
