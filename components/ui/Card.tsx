"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/cn";

/**
 * Card that lifts and tilts gently towards the mouse.
 * Touch screens and "reduce motion" users get a plain card (no tilt).
 */
export function Card({
  children,
  className,
  outerClassName,
  strength = 6,
}: {
  children: React.ReactNode;
  className?: string;
  /** Classes for the outer wrapper (e.g. to pass a subgrid through). */
  outerClassName?: string;
  /** Maximum tilt in degrees. */
  strength?: number;
}) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 220, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [strength, -strength]), spring);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-strength, strength]), spring);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <div className={cn("h-full [perspective:1000px]", outerClassName)}>
      <motion.div
        onPointerMove={onPointerMove}
        onPointerLeave={reset}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={reduce ? undefined : { y: -6 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className={cn(
          "relative h-full rounded-card border border-line bg-white shadow-soft transition-shadow duration-300 hover:shadow-lift",
          className,
        )}
      >
        {children}
      </motion.div>
    </div>
  );
}
