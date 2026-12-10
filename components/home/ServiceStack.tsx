"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "motion/react";
import { serviceCards } from "@/content/business";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/** How far (px) or how fast a swipe has to be before the card is thrown away. */
const THROW_DISTANCE = 90;
const THROW_VELOCITY = 500;
/** Where a thrown card flies to (px) and how far it turns (degrees). */
const OFF_SCREEN = 420;
/** Cards you can see in the stack; the rest wait out of sight. */
const VISIBLE = 3;
/**
 * Size, drop and fade for each visible card, front first. Cards are the same
 * height and scale from their bottom edge, so the back ones peek out
 * 14px and 28px below the front one.
 */
const LAYERS = [
  { scale: 1, y: 0, opacity: 1 },
  { scale: 0.94, y: 14, opacity: 0.9 },
  { scale: 0.88, y: 28, opacity: 0.7 },
];
const HIDDEN = { scale: 0.88, y: 28, opacity: 0 };
const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;

/** Fade the floating chat buttons while a card is being dragged (see globals.css). */
let showButtonsTimer: ReturnType<typeof setTimeout> | undefined;
function setDragging(on: boolean) {
  clearTimeout(showButtonsTimer);
  if (on) document.documentElement.dataset.stackDragging = "true";
  else showButtonsTimer = setTimeout(() => delete document.documentElement.dataset.stackDragging, 300);
}

/**
 * Swipeable stack of service cards for phones (the grid takes over from 768px).
 * Swipe left for the next card, right for the previous one, tap an indicator,
 * or use the arrow keys. It loops both ways and never moves on by itself.
 * With "reduce motion" on there is no tilt or throw, just a quick fade.
 */
export function ServiceStack() {
  const n = serviceCards.length;
  const reduce = !!useReducedMotion();
  /** `dir` is +1 after moving forward and -1 after going back. */
  const [{ index, dir }, setState] = useState({ index: 0, dir: 1 });

  const go = useCallback((step: number) => setState((s) => ({ index: (s.index + step + n) % n, dir: step > 0 ? 1 : -1 })), [n]);
  const jumpTo = (i: number) => setState((s) => (i === s.index ? s : { index: i, dir: i > s.index ? 1 : -1 }));

  // Every card is as tall as the tallest one, so the layers line up and the page never jumps.
  const [height, setHeight] = useState<number>();
  const heights = useRef(new Map<Element, number>());
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const seen = heights.current;
    const ro = new ResizeObserver(() => {
      seen.set(el, el.offsetHeight);
      const tallest = Math.max(...seen.values());
      if (tallest > 0) setHeight(tallest + 2); // + the card's 1px border, top and bottom
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      seen.delete(el);
    };
  }, []);

  useEffect(() => () => setDragging(false), []);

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
                  transition={reduce ? { duration: 0 } : SPRING}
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

      {/* Stack: room for the two layers underneath, plus clear space before what follows. */}
      <div data-stack className="relative mt-3 pb-20" style={{ height: height ? height + 80 : 640 }}>
        {serviceCards.map((item, i) => (
          <StackCard key={item.slug} pos={(i - index + n) % n} dir={dir} reduce={reduce} height={height} onSwipe={go}>
            {(front) => (
              <div ref={measure} className="flex flex-col">
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#0B1B3F]">
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    sizes="100vw"
                    loading={i === 0 ? "eager" : "lazy"}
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
                      draggable={false}
                      className="inline-flex items-center gap-1.5 rounded-[4px] font-semibold text-brand hover:text-brand-hover"
                    >
                      Learn more<span className="sr-only"> about {item.title}</span>
                      <Icon name="arrow" className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </StackCard>
        ))}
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
      <p className="sr-only" aria-live="polite">
        {serviceCards[index].title}, service {index + 1} of {n}
      </p>
    </section>
  );
}

/**
 * One card. The same element stays on screen as it moves through the stack, so
 * it can animate between positions. Outer layer: place in the stack.
 * Inner layer: the finger drag, the throw and the return.
 */
function StackCard({
  pos,
  dir,
  reduce,
  height,
  onSwipe,
  children,
}: {
  pos: number;
  dir: number;
  reduce: boolean;
  height: number | undefined;
  onSwipe: (step: number) => void;
  children: (front: boolean) => React.ReactNode;
}) {
  const front = pos === 0;
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-OFF_SCREEN, -160, 0, 160, OFF_SCREEN], [-12, -8, 0, 8, 12]);
  const fade = useTransform(x, [-OFF_SCREEN, -160, 0, 160, OFF_SCREEN], [0, 0.75, 1, 0.75, 0]);
  const dragged = useRef(0);

  // What just happened to this card: thrown away from the front, or coming back to it.
  const [move, setMove] = useState<{ pos: number; kind: "leaving" | "returning" | null }>({ pos, kind: null });
  if (move.pos !== pos) {
    const leaving = !reduce && move.pos === 0 && dir > 0;
    const returning = !reduce && pos === 0 && dir < 0;
    setMove({ pos, kind: leaving ? "leaving" : returning ? "returning" : null });
  }
  const leaving = move.kind === "leaving";
  const returning = move.kind === "returning";

  useLayoutEffect(() => {
    if (leaving) {
      const a = animate(x, -OFF_SCREEN, { duration: 0.22, ease: "easeOut" });
      a.then(() => setMove((m) => ({ ...m, kind: null })));
      return () => a.stop();
    }
    if (returning) {
      x.set(-OFF_SCREEN);
      const a = animate(x, 0, SPRING);
      return () => a.stop();
    }
    x.set(0);
  }, [leaving, returning, pos, x]);

  const layer = leaving ? LAYERS[0] : pos < VISIBLE ? LAYERS[pos] : HIDDEN;
  // Cards that jump in or out of sight do so instantly; the others spring into place.
  const instant = returning || (!leaving && pos >= VISIBLE);

  function onDragEnd(_: unknown, info: PanInfo) {
    setDragging(false);
    if (Math.abs(info.offset.x) > THROW_DISTANCE || Math.abs(info.velocity.x) > THROW_VELOCITY) {
      onSwipe(info.offset.x < 0 ? 1 : -1);
    }
  }

  return (
    <motion.div
      data-pos={pos}
      inert={!front}
      aria-hidden={!front}
      initial={false}
      animate={layer}
      transition={reduce ? { duration: 0.15 } : instant ? { duration: 0 } : SPRING}
      style={{ zIndex: leaving ? VISIBLE + 1 : Math.max(0, VISIBLE - pos), pointerEvents: front ? "auto" : "none" }}
      className="absolute inset-x-0 top-0 origin-bottom"
    >
      <motion.article
        drag={front && !reduce ? "x" : false}
        dragSnapToOrigin
        dragElastic={0.6}
        // Every new touch starts clean, so a tap after a swipe still opens the link.
        onPointerDown={() => {
          dragged.current = 0;
        }}
        // A swipe must not count as a tap on the "Learn more" link.
        onClickCapture={(e) => {
          if (Math.abs(dragged.current) > 8) e.preventDefault();
        }}
        onDragStart={() => setDragging(true)}
        onDrag={(_, info) => {
          dragged.current = info.offset.x;
        }}
        onDragEnd={front && !reduce ? onDragEnd : undefined}
        // Without dragging (reduce motion), a swipe still changes the card.
        onPanEnd={front && reduce ? onDragEnd : undefined}
        style={{ x, rotate, opacity: fade, height, touchAction: "pan-y" }}
        className={cn(
          "overflow-hidden rounded-[20px] border border-line bg-white select-none",
          front || leaving ? "cursor-grab shadow-[0_12px_28px_rgba(11,27,63,0.12)] active:cursor-grabbing" : "shadow-[0_6px_14px_rgba(11,27,63,0.08)]",
        )}
      >
        {children(front)}
      </motion.article>
    </motion.div>
  );
}
