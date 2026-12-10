"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue, type PanInfo } from "motion/react";
import { serviceCards } from "@/content/business";
import { Icon } from "@/components/ui/Icon";
import { ScrollVideo } from "@/components/ui/ScrollVideo";
import { dismissSwipeHint, SwipeHint, swipeHintSeen } from "./SwipeHint";
import { cn } from "@/lib/cn";

/** How far (finger px) or how fast a swipe has to be before the card is thrown away. */
const THROW_DISTANCE = 90;
const THROW_VELOCITY = 500;
/** Where a thrown card flies to (px). */
const OFF_SCREEN = 420;
/** Cards you can see in the stack; the rest are hidden (but stay loaded). */
const VISIBLE = 3;
/** Card travel (px) at which the cards behind have fully moved forward. */
const FULL_PULL = 60;

/** The "pop" when a card comes forward. */
const SPRING = { type: "spring", stiffness: 380, damping: 30, mass: 0.9 } as const;
/** The throw: same spring, finished as soon as the card is off screen (under 220ms). */
const EXIT = { ...SPRING, restDelta: 45, restSpeed: 100000 } as const;
/** Low-end phones and "reduce motion": a plain quick slide and fade. */
const SIMPLE = { type: "tween", duration: 0.18, ease: "easeOut" } as const;
/** How far the first card slides, once, to show that it moves. */
const PEEK = 28;
let peeked = false; // once per visit

/** Fade the floating chat buttons while a card is being dragged (see globals.css). */
let showButtonsTimer: ReturnType<typeof setTimeout> | undefined;
function setDragging(on: boolean) {
  clearTimeout(showButtonsTimer);
  if (on) document.documentElement.dataset.stackDragging = "true";
  else showButtonsTimer = setTimeout(() => delete document.documentElement.dataset.stackDragging, 300);
}

const noSubscribe = () => () => {};
/** 4 CPU cores or fewer: skip the tilt. */
const useLowEndPhone = () =>
  useSyncExternalStore(
    noSubscribe,
    () => (navigator.hardwareConcurrency ?? 8) <= 4,
    () => false,
  );

/** True inside the front card. */
const FrontCard = createContext(false);

/** A card's video: only the front card's one plays, and it pauses when swiped away. */
function CardVideo(video: { src: string; poster: string; label: string }) {
  return <ScrollVideo fill active={useContext(FrontCard)} {...video} />;
}

/**
 * What is inside each card. Built once: it never changes, so a swipe does not
 * make React redo it. (Cards behind are `inert`, so their links cannot be used.)
 */
const CONTENTS = serviceCards.map((item, i) => (
  <div key={item.slug} data-content className="flex flex-col">
    <div className="relative aspect-[2/1] w-full shrink-0 overflow-hidden bg-[#0B1B3F]">
      {item.video ? (
        <CardVideo {...item.video} />
      ) : (
        <Image
          src={item.image.src}
          alt={item.image.alt}
          fill
          sizes="(max-width: 768px) 92vw, 380px"
          placeholder="blur"
          blurDataURL={item.image.blurDataURL}
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : "low"}
          draggable={false}
          className="object-cover"
        />
      )}
    </div>
    <div className="flex flex-col p-5">
      <h3 className="text-xl leading-snug font-bold tracking-tight text-navy">{item.title}</h3>
      <p className="mt-2 line-clamp-2 text-[15px] leading-6 text-muted">{item.summary}</p>
      <ul className="mt-3 space-y-2">
        {item.points.map((p) => (
          <li key={p} className="flex items-start gap-3 leading-6 text-navy">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
              <Icon name="check" className="h-3.5 w-3.5" />
            </span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
      <div className="pt-3">
        <Link
          href={`/services#${item.slug}`}
          draggable={false}
          className="inline-flex items-center gap-1.5 rounded-[4px] font-semibold text-brand hover:text-brand-hover"
        >
          Learn more<span className="sr-only"> about {item.title}</span>
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </div>
));

/**
 * Swipeable stack of service cards for phones (the grid takes over from 768px).
 * Swipe left for the next card, right for the previous one, tap an indicator,
 * or use the arrow keys. It loops both ways and never moves on by itself.
 *
 * Built for smooth dragging: the finger drives Motion values only (no React
 * re-render until the swipe is over), and only transform and opacity animate.
 */
export function ServiceStack() {
  const n = serviceCards.length;
  const reduce = !!useReducedMotion();
  const lowEnd = useLowEndPhone();
  const simple = reduce || lowEnd;
  /** `dir` is +1 after moving forward and -1 after going back. */
  const [{ index, dir }, setState] = useState({ index: 0, dir: 1 });
  /** 0 → 1 as the front card is pulled away: moves the cards behind forward. */
  const pull = useMotionValue(0);

  const go = useCallback(
    (step: number) => {
      dismissSwipeHint();
      setState((s) => ({ index: (s.index + step + n) % n, dir: step > 0 ? 1 : -1 }));
    },
    [n],
  );
  const jumpTo = (i: number) => {
    dismissSwipeHint();
    setState((s) => (i === s.index ? s : { index: i, dir: i > s.index ? 1 : -1 }));
  };

  // Every card is as tall as the tallest. Measured on mount and after a resize, never during a swipe.
  const stackRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useLayoutEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const measure = () => {
      const tallest = Math.max(0, ...[...stack.querySelectorAll<HTMLElement>("[data-content]")].map((el) => el.offsetHeight));
      if (tallest > 0) setHeight(tallest + 2); // + the card's 1px border, top and bottom
    };
    measure();
    document.fonts?.ready.then(measure);
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Load and decode the coming cards' images ahead of time, so a swipe never waits for one.
  useEffect(() => {
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    [1, 2, VISIBLE].forEach((pos) => {
      const img = stackRef.current?.querySelector<HTMLImageElement>(`[data-pos="${pos}"] img`);
      if (!img) return;
      img.loading = "eager";
      img.decode().catch(() => {});
    });
  }, [index]);

  useEffect(() => () => setDragging(false), []);

  // The first time the stack comes into view, nudge the front card to show it can be swiped.
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    const stack = stackRef.current;
    if (!stack || reduce || peeked) return;
    let timer: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || peeked) return;
        if (!window.matchMedia("(pointer: coarse) and (max-width: 767px)").matches || swipeHintSeen()) return;
        peeked = true;
        io.disconnect();
        timer = setTimeout(() => setPeek(true), 350);
      },
      { threshold: 0.5 },
    );
    io.observe(stack);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [reduce]);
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
      className="mt-4 rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand md:hidden"
    >
      {/* Indicators + counter */}
      <div className="flex items-center justify-between gap-4">
        <ul className="flex items-center gap-2 [contain:layout]" aria-label="Choose a service">
          {serviceCards.map((s, i) => (
            <li key={s.slug}>
              <button
                type="button"
                onClick={() => jumpTo(i)}
                aria-label={`Show ${s.title}`}
                aria-current={i === index ? "true" : undefined}
                className="flex h-11 cursor-pointer items-center px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-1.5 rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none",
                    i === index ? "w-6 bg-[#1D4ED8]" : "w-1.5 bg-[#CBD5E1]",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-muted tabular-nums" aria-hidden="true">
          {index + 1} / {n}
        </p>
      </div>

      <SwipeHint />

      {/* Stack: 32px on top for the two cards peeking out behind the front one. */}
      <div ref={stackRef} data-stack className="relative pt-8" style={{ height: height ? height + 32 : 500 }}>
        {serviceCards.map((item, i) => (
          <StackCard key={item.slug} pos={(i - index + n) % n} dir={dir} simple={simple} pull={pull} height={height} peek={peek} onSwipe={go}>
            {CONTENTS[i]}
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
 * One card. The same element stays mounted as it moves through the stack.
 * Outer layer: place in the stack (`depth` 0 = front; 1 and 2 behind, peeking 14px and 28px above).
 * Inner layer: the finger drag, the throw and the return (`x`).
 */
function StackCard({
  pos,
  dir,
  simple,
  pull,
  height,
  peek,
  onSwipe,
  children,
}: {
  pos: number;
  dir: number;
  simple: boolean;
  pull: MotionValue<number>;
  height: number | undefined;
  /** Turns true once, to play the "this moves" nudge on the front card. */
  peek: boolean;
  onSwipe: (step: number) => void;
  children: React.ReactNode;
}) {
  const front = pos === 0;
  const near = pos < VISIBLE;
  const settled = Math.min(pos, VISIBLE);

  const depth = useMotionValue(settled);
  const scale = useTransform(depth, (d) => 1 - 0.06 * d);
  const y = useTransform(depth, (d) => -14 * d); // cards behind peek out above
  const layerOpacity = useTransform(depth, [0, 1, 2, 3], [1, 0.9, 0.7, 0]);
  const visibility = useTransform(depth, (d) => (d > 2.98 ? "hidden" : "visible"));
  const zIndex = useMotionValue(VISIBLE - settled);

  const x = useMotionValue(0);
  const rotate = useTransform(x, (v) => (simple ? 0 : Math.max(-12, Math.min(12, v / 14))));
  const fade = useTransform(x, [-OFF_SCREEN, -160, 0, 160, OFF_SCREEN], [0, 0.8, 1, 0.8, 0]);

  const dragged = useRef(0);

  // The one-time peek: slide left, then spring back.
  const hasPeeked = useRef(false);
  useEffect(() => {
    if (!peek || !front || hasPeeked.current) return;
    hasPeeked.current = true;
    animate(x, -PEEK, { duration: 0.25, ease: "easeOut" }).then(() => animate(x, 0, { type: "spring", duration: 0.35, bounce: 0.45 }));
  }, [peek, front, x]);

  // While the front card is pulled, the two behind it follow the finger.
  useMotionValueEvent(pull, "change", (p) => {
    if (pos === 1 || pos === 2) depth.set(pos - p);
  });

  // Animate to the new place whenever the card's position changes.
  const previous = useRef(pos);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = pos;
    if (from === pos) return;
    const spring = simple ? SIMPLE : SPRING;

    if (from === 0 && dir > 0) {
      // Thrown: fly off on top, then slip to the back of the stack out of sight.
      zIndex.set(VISIBLE + 1);
      const throwIt = animate(x, -OFF_SCREEN, simple ? SIMPLE : EXIT);
      const settle = () => {
        zIndex.set(VISIBLE - settled);
        depth.set(settled);
        x.set(0);
      };
      throwIt.then(settle);
      return () => {
        throwIt.stop();
        settle();
      };
    }

    zIndex.set(VISIBLE - settled);
    if (pos === 0 && dir < 0) {
      // Coming back: slides in from the side it left by.
      depth.set(0);
      x.set(-OFF_SCREEN);
      const slide = animate(x, 0, spring);
      return () => slide.stop();
    }
    // Moving up or down a place. Cards that are out of sight just jump.
    if (from >= VISIBLE && pos >= VISIBLE) return;
    const move = animate(depth, settled, spring);
    return () => move.stop();
  }, [pos, dir, simple, settled, depth, x, zIndex]);

  function onDragEnd(_: unknown, info: PanInfo) {
    setDragging(false);
    if (Math.abs(info.offset.x) > THROW_DISTANCE || Math.abs(info.velocity.x) > THROW_VELOCITY) {
      onSwipe(info.offset.x < 0 ? 1 : -1); // the only React update of the whole swipe
    } else {
      animate(pull, 0, SPRING);
    }
  }

  return (
    <motion.div
      data-pos={pos}
      inert={!front}
      aria-hidden={!front}
      style={{ scale, y, opacity: layerOpacity, visibility, zIndex, pointerEvents: front ? "auto" : "none" }}
      className={cn("absolute inset-x-0 top-8 origin-top", near && "will-change-transform")}
    >
      <motion.article
        drag={front ? "x" : false}
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.4}
        dragMomentum={false}
        dragTransition={{ bounceStiffness: 380, bounceDamping: 30 }}
        // Every new touch starts clean, so a tap after a swipe still opens the link.
        onPointerDown={() => {
          dragged.current = 0;
        }}
        // A swipe must not count as a tap on the "Learn more" link.
        onClickCapture={(e) => {
          if (Math.abs(dragged.current) > 8) e.preventDefault();
        }}
        onDragStart={() => {
          pull.jump(0);
          setDragging(true);
        }}
        onDrag={(_, info) => {
          dragged.current = info.offset.x;
          if (Math.abs(info.offset.x) > 20) dismissSwipeHint();
          pull.set(Math.min(Math.abs(x.get()) / FULL_PULL, 1));
        }}
        onDragEnd={front ? onDragEnd : undefined}
        style={{ x, rotate, opacity: fade, height, touchAction: "pan-y" }}
        className={cn(
          "overflow-hidden rounded-[20px] border border-line bg-white select-none",
          near && "will-change-transform",
          // Static shadows only: a shadow is never animated.
          front ? "cursor-grab shadow-[0_12px_28px_rgba(11,27,63,0.12)] active:cursor-grabbing" : "shadow-[0_2px_6px_rgba(11,27,63,0.06)]",
        )}
      >
        <FrontCard value={front}>{children}</FrontCard>
      </motion.article>
    </motion.div>
  );
}
