"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { visibleProjects, type Project } from "@/data/projects";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { useMediaQuery, useSaveData } from "@/lib/use-browser";
import { cn } from "@/lib/cn";
import { ProjectCard } from "./ProjectCard";
import { ProjectLightbox } from "./ProjectLightbox";

/**
 * "Our Work" showcase, used on the home page (first 3 projects + "See all work")
 * and on /work (all projects + category filter).
 * First project = wide featured card; the rest = two-column grid.
 * Hides itself when there are no projects with show: true.
 */
export function ProjectShowcase({ variant }: { variant: "home" | "page" }) {
  const isPage = variant === "page";
  const all = useMemo(() => (isPage ? visibleProjects : visibleProjects.slice(0, 3)), [isPage]);
  const categories = useMemo(() => [...new Set(all.map((p) => p.category))], [all]);
  const [filter, setFilter] = useState<string>("All");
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
  const cardHeading = isPage ? "h2" : "h3";
  const [featured, ...rest] = list;

  const card = (p: Project, i: number, isFeatured = false) => (
    <ProjectCard
      project={p}
      featured={isFeatured}
      touch={touch}
      autoplay={autoplay}
      active={activeId === p.id}
      onRatio={onRatio}
      onOpen={() => setOpen(i)}
      headingLevel={cardHeading}
    />
  );

  return (
    <section aria-labelledby={`work-title-${variant}`} className={cn(isPage ? "page-top" : "py-10 md:py-12 lg:py-14")}>
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">Our work</p>
          <Title id={`work-title-${variant}`} className="mt-3 text-3xl font-bold tracking-tight text-balance text-[#0B1B3F] sm:text-4xl">
            Systems we&apos;ve designed and built
          </Title>
          <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-12 bg-[#1D4ED8]" />
          <p className="mt-4 text-lg text-[#475569]">Real software for real businesses. Click any screen to view it full size.</p>
        </div>

        {/* Filter (/work only, when there is more than one category) */}
        {isPage && categories.length > 1 && (
          <div role="group" aria-label="Filter projects by category" className="mt-8 flex flex-wrap justify-center gap-2">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
                className={cn(
                  "min-h-10 cursor-pointer rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]",
                  filter === c ? "border-[#0B1B3F] bg-[#0B1B3F] text-white" : "border-[#E2E8F0] bg-white text-[#0B1B3F] hover:border-[#1D4ED8] hover:text-[#1D4ED8]",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Cards. `key` restarts the fade when the filter changes. */}
        <div key={filter} className="mt-10">
          {featured && (
            <Reveal duration={0.3}>
              {card(featured, 0, true)}
            </Reveal>
          )}
          {rest.length > 0 && (
            <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:mt-8 lg:gap-8">
              {rest.map((p, i) => (
                <li key={p.id} className="h-full">
                  <Reveal duration={0.3} delay={(i + 1) * 0.08} className="h-full">
                    {card(p, i + 1)}
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Bottom actions */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {!isPage && (
            <Link href="/work" className={buttonClass("secondary")}>
              See all work
            </Link>
          )}
          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn bg-[#0B1B3F] px-6 py-3 text-[0.95rem] font-semibold text-white transition duration-200 hover:-translate-y-px hover:bg-[#16294f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            Want something like this? Let&apos;s talk
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <ProjectLightbox items={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </section>
  );
}
