"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "motion/react";
import { serviceCards } from "@/content/business";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/** How far (px) or how fast a swipe has to be before the card is thrown away. */
const THROW_DISTANCE = 90;
const THROW_VELOCITY = 500;
/** Cards you can see in the stack; the rest wait out of sight. */
const VISIBLE = 3;
/** Position, size and fade for each visible card, front first. */
const LAYERS = [
  { scale: 1, y: 0, opacity: 1 },
  { scale: 0.94, y: 14, opacity: 0.9 },
  { scale: 0.88, y: 28, opacity: 0.7 },
];

/**
 * Swipeable stack of service cards for phones (the grid takes over from 768px).
 * Swipe left or right, tap an indicator, or use the arrow keys. It loops both
 * ways and never moves on by itself.
 * With "reduce motion" on there is no tilt or throw, just a quick fade.
 */
export function ServiceStack() {
  const n = serviceCards.length;
  const reduce = useReducedMotion();
  const labelId = useId();
  const [index, setIndex] = useState(0);
  /** +1 went forward, -1 went back: tells the leaving card which way to fly. */
  const [dir, setDir] = useState(1);

  const go = useCallback(
    (step: number) => {
      setDir(step > 0 ? 1 : -1);
      setIndex((i) => (i + step + n) % n);
    },
    [n],
  );
  const jumpTo = (i: number) => {
    if (i === index) return;
    setDir(i > index ? 1 : -1);
    setIndex(i);
  };

  // Keep the stack a fixed height (the tallest card plus 40px) so the page never jumps.
  const [height, setHeight] = useState<number>();
  const heights = useRef(new Map<number, number>());
  const measure = useCallback((i: number, el: HTMLElement | null) => {
    if (!el) return;
    const ro = new ResizeObserver(() => {
      heights.current.set(i, el.offsetHeight);
      const tallest = Math.max(...heights.current.values());
      if (Number.isFinite(tallest) && tallest > 0) setHeight(tallest + 40);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Drag feel for the front card.
  const x = useMotionValue(0);
  const rotate = useTransform(x, (v) => Math.max(-8, Math.min(8, v / 20)));
  const dragOpacity = useTransform(x, [-220, 0, 220], [0.55, 1, 0.55]);
  const dragged = useRef(0);

  useEffect(() => {
    x.set(0);
  }, [index, x]);

  function onDragEnd(_: unknown, info: PanInfo) {
    const far = Math.abs(info.offset.x) > THROW_DISTANCE;
    const fast = Math.abs(info.velocity.x) > THROW_VELOCITY;
    if (far || fast) go(info.offset.x < 0 ? 1 : -1);
    else x.set(0);
  }

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Our services"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
      className="mt-6 rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand md:hidden"
    >
      {/* Indicators + counter */}
      <div className="flex items-center justify-between gap-4">
        <ul className="flex items-center gap-2" aria-label="Choose a service">
          {serviceCards.map((s, i) => (
            <li key={s.slug}>
              <button
                type="button"
                onClick={() => jumpTo(i)}
                aria-label={`Show ${s.title}`}
                aria-current={i === index ? "true" : undefined}
                className="flex h-11 cursor-pointer items-center px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <motion.span
                  aria-hidden="true"
                  animate={{ width: i === index ? 24 : 6, backgroundColor: i === index ? "#1D4ED8" : "#CBD5E1" }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 26 }}
                  className="block h-1.5 rounded-full"
                />
              </button>
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-muted tabular-nums" aria-hidden="true">
          {index + 1} / {n}
        </p>
      </div>

      {/* Stack */}
      <div data-stack className="relative mt-3" style={{ height }}>
        {serviceCards.map((item, i) => {
          const pos = (i - index + n) % n;
          const layer = LAYERS[pos];
          const front = pos === 0;
          const hidden = pos >= VISIBLE;
          const card = (
            <article
              ref={(el) => void measure(i, el)}
              aria-label={`Service ${i + 1} of ${n}`}
              className={cn(
                "flex flex-col overflow-hidden rounded-[20px] border border-line bg-white",
                front && "shadow-[0_12px_28px_rgba(11,27,63,0.12)]",
              )}
            >
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#0B1B3F]">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  sizes="100vw"
                  priority={i === 0}
                  draggable={false}
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col p-5">
                <h3 className="text-xl leading-snug font-bold tracking-tight text-navy">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{item.summary}</p>
                <ul className="mt-5 space-y-2.5">
                  {item.points.map((p) => (
                    <li key={p} className="flex items-start gap-3 leading-6 text-navy">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
                        <Icon name="check" className="h-3.5 w-3.5" />
                      </span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-6">
                  <Link
                    href={`/services#${item.slug}`}
                    tabIndex={front ? undefined : -1}
                    // A swipe must not count as a tap on the link.
                    onClickCapture={(e) => {
                      if (Math.abs(dragged.current) > 8) e.preventDefault();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-[4px] font-semibold text-brand hover:text-brand-hover"
                  >
                    Learn more<span className="sr-only"> about {item.title}</span>
                    <Icon name="arrow" className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>
          );

          if (!front) {
            return (
              <motion.div
                key={item.slug}
                inert={true}
                aria-hidden="true"
                animate={hidden ? { scale: 0.88, y: 28, opacity: 0 } : layer}
                transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 380, damping: 26 }}
                style={{ zIndex: VISIBLE - pos, pointerEvents: "none" }}
                className="absolute inset-x-0 top-0 origin-top"
              >
                {card}
              </motion.div>
            );
          }

          return (
            <AnimatePresence key={item.slug} custom={dir} initial={false} mode="popLayout">
              <motion.div
                key={index}
                custom={dir}
                drag={reduce ? false : "x"}
                dragElastic={0.6}
                dragSnapToOrigin
                onDrag={(_, info) => {
                  dragged.current = info.offset.x;
                }}
                onDragEnd={onDragEnd}
                // Every new touch starts clean, so a tap after a swipe still opens the link.
                onPointerDown={() => {
                  dragged.current = 0;
                }}
                initial={reduce ? { opacity: 0 } : { scale: 0.94, y: 14, opacity: 0.9 }}
                animate={reduce ? { opacity: 1 } : { scale: 1, y: 0, opacity: 1 }}
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0.15 } }
                    : { x: dir > 0 ? -420 : 420, rotate: dir > 0 ? -12 : 12, opacity: 0, transition: { duration: 0.22 } }
                }
                transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 380, damping: 26 }}
                style={reduce ? { zIndex: VISIBLE } : { x, rotate, opacity: dragOpacity, zIndex: VISIBLE, touchAction: "pan-y" }}
                className="absolute inset-x-0 top-0 origin-top cursor-grab active:cursor-grabbing"
              >
                {card}
              </motion.div>
            </AnimatePresence>
          );
        })}
      </div>

      {/* For screen readers and keyboards that do not send arrow keys here. */}
      <div className="sr-only">
        <button type="button" onClick={() => go(-1)}>
          Previous service
        </button>
        <button type="button" onClick={() => go(1)}>
          Next service
        </button>
      </div>
      <p id={labelId} className="sr-only" aria-live="polite">
        {serviceCards[index].title}, service {index + 1} of {n}
      </p>
    </section>
  );
}
