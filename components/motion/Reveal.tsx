"use client";

import { motion, useReducedMotion } from "motion/react";
import type { RevealFrom } from "./reveal-side";

/** Start offsets for each direction (px). */
const OFFSET: Record<RevealFrom, { x: number; y: number }> = {
  left: { x: -56, y: 0 },
  right: { x: 56, y: 0 },
  up: { x: 0, y: 24 },
};

/**
 * Slides an element in smoothly when it scrolls into view (once).
 * `from` picks the side it comes from. With "reduce motion" turned on there is
 * no animation: the content simply appears.
 * <main> clips sideways overflow, so the slide never causes horizontal scrolling.
 */
export function Reveal({
  children,
  delay = 0,
  from = "up",
  duration = 0.75,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  from?: RevealFrom;
  /** Seconds. */
  duration?: number;
  className?: string;
}) {
  const o = OFFSET[from];
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x: o.x, y: o.y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={reduce ? { duration: 0 } : { duration, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
