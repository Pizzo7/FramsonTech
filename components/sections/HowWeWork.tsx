"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll, useSpring, motion } from "motion/react";
import { processSection as cfg } from "@/config/process";
import { enabledOffers } from "@/config/offers";
import { Check } from "lucide-react";
import { business } from "@/content/business";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";
import { SECTION_ICONS } from "./icons";

type Track = { horizontal: boolean; x: number; y: number; length: number };

/**
 * "How we work": four steps joined by a line.
 * Desktop: four columns, horizontal line. Mobile/tablet: vertical timeline on the left.
 * A blue line fills the grey one as the section scrolls into view, and each
 * step's circle turns solid blue when the blue line reaches it.
 * The line is measured from the real circle positions, so it always lines up.
 * Reduced motion: everything shown filled, no animation.
 */
export function HowWeWork({ id = "how-we-work" }: { id?: string }) {
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const circles = useRef<(HTMLSpanElement | null)[]>([]);
  const [track, setTrack] = useState<Track | null>(null);
  const [stops, setStops] = useState<number[]>([]);
  const [reached, setReached] = useState(0);

  // Measure circle centres (relative to the list) on mount and on resize.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const base = list.getBoundingClientRect();
      const pts = circles.current.filter(Boolean).map((c) => {
        const r = c!.getBoundingClientRect();
        return { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top };
      });
      if (pts.length < 2) return;
      const first = pts[0], last = pts[pts.length - 1];
      const horizontal = Math.abs(last.x - first.x) > Math.abs(last.y - first.y);
      const length = horizontal ? last.x - first.x : last.y - first.y;
      setTrack({ horizontal, x: first.x, y: first.y, length });
      setStops(pts.map((p) => (horizontal ? (p.x - first.x) / length : (p.y - first.y) / length)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  // Scroll progress through the steps: 0 when the list's top reaches 80% down the screen,
  // 1 when its bottom reaches 85% (so the last step fills while it is clearly visible).
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 80%", "end 85%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  useMotionValueEvent(progress, "change", (v) => {
    const n = stops.filter((s) => v >= s - 0.001).length;
    if (n !== reached) setReached(n);
  });

  const allReached = reduce ? cfg.steps.length : reached;

  return (
    <section aria-labelledby={id} className="py-10 md:py-12 lg:py-14">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <SectionHeader id={id} label={cfg.label} title={cfg.heading} text={cfg.text} />

        <ol ref={listRef} className="relative mt-12 grid gap-6 lg:grid-cols-4 lg:gap-6">
          {/* Grey track + blue fill, placed exactly between the first and last circle. */}
          {track && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bg-[#E2E8F0]"
              style={
                track.horizontal
                  ? { left: track.x, top: track.y - 1, width: track.length, height: 2 }
                  : { left: track.x - 1, top: track.y, width: 2, height: track.length }
              }
            >
              <motion.span
                className="absolute inset-0 bg-[#1D4ED8]"
                style={
                  reduce
                    ? undefined
                    : track.horizontal
                      ? { scaleX: progress, transformOrigin: "left center" }
                      : { scaleY: progress, transformOrigin: "center top" }
                }
              />
            </span>
          )}

          {cfg.steps.map((step, i) => {
            const Icon = SECTION_ICONS[step.icon];
            const on = i < allReached;
            const n = String(i + 1).padStart(2, "0");
            return (
              <li key={step.title} className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-4 lg:grid-cols-1 lg:grid-rows-[auto_1fr] lg:justify-items-center lg:gap-6">
                {/* Timeline circle */}
                <span
                  ref={(el) => {
                    circles.current[i] = el;
                  }}
                  aria-hidden="true"
                  className={cn(
                    "relative z-10 mt-5 flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition-colors duration-300 lg:mt-0",
                    on ? "border-[#1D4ED8] bg-[#1D4ED8] text-white" : "border-[#CBD5E1] bg-white text-[#475569]",
                  )}
                >
                  {i + 1}
                </span>

                <Reveal duration={0.5} delay={reduce ? 0 : i * 0.08} className="h-full w-full min-w-0">
                  <div className="h-full rounded-[16px] border border-[#E2E8F0] bg-white p-6 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_8px_20px_-10px_rgba(11,27,63,0.25)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] border border-[#E2E8F0] bg-[#F4F8FF] text-[#1D4ED8]">
                        <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={2} />
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-5xl leading-none font-extrabold text-transparent [-webkit-text-stroke:1.5px_#93C5FD]"
                      >
                        {n}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-bold text-[#0B1B3F]">
                      <span className="sr-only">Step {i + 1}: </span>
                      {step.title}
                    </h3>
                    <p className="mt-2 leading-relaxed text-[#475569]">{step.text}</p>
                    <p className="mt-4 text-sm leading-relaxed">
                      <span className="font-semibold text-[#1D4ED8]">You get: </span>
                      <span className="text-[#0B1B3F]">{step.result}</span>
                    </p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>

        {/* Offers switched on in config/offers.ts (hidden when none are on). */}
        {enabledOffers.length > 0 && (
          <ul aria-label="What you can expect" className="mt-10 flex flex-wrap justify-center gap-2">
            {enabledOffers.map((o) => (
              <li
                key={o.id}
                title={o.text}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F4F8FF] px-3.5 py-1.5 text-sm font-medium text-[#0B1B3F]"
              >
                <Check aria-hidden="true" className="h-4 w-4 text-[#1D4ED8]" strokeWidth={2.5} />
                {o.title}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <Link
            href={cfg.cta.href}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn bg-[#0B1B3F] px-6 py-3 text-[0.95rem] font-semibold text-white transition duration-200 hover:-translate-y-px hover:bg-[#16294f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            {cfg.cta.label}
          </Link>
          <a
            href={business.contact.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${cfg.whatsappLine} (opens in a new tab)`}
            className="rounded-[4px] text-sm text-[#475569] underline-offset-4 hover:text-[#0B1B3F] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            {cfg.whatsappLine}
          </a>
        </div>
      </div>
    </section>
  );
}
