"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

/**
 * One stat value. Numbers are rendered final in the server HTML (no hydration
 * mismatch), then count up from 0 the first time they come into view.
 * Text values fade in. With "reduce motion" the final value simply shows.
 */
export function StatNumber({ value, suffix }: { value: number | string; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || reduce || typeof value !== "number" || !num.current) return;
    const el = num.current;
    const controls = animate(0, value, {
      duration: Math.min(1.6, 0.6 + value * 0.08),
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => (el.textContent = String(Math.round(v))),
    });
    return () => controls.stop();
  }, [inView, reduce, value]);

  if (typeof value === "number") {
    return (
      <span ref={ref}>
        <span ref={num}>{value}</span>
        {suffix}
      </span>
    );
  }
  return (
    <motion.span
      ref={ref}
      className="inline-block"
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={inView || reduce ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {value}
      {suffix}
    </motion.span>
  );
}
