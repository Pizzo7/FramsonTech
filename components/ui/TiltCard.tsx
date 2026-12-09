"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/cn";

/**
 * Card with real depth: it tilts towards the mouse, lifts, and casts a layered
 * shadow. Children can use `[transform:translateZ(Npx)]` to float above the
 * surface, because the card keeps a 3D space (preserve-3d).
 * Mouse only: touch screens and "reduce motion" get a plain, still card.
 */
export function TiltCard({
  children,
  className,
  /** Maximum tilt in degrees. */
  strength = 7,
  /** How far the card lifts on hover, in px. */
  lift = 6,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  lift?: number;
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
    <div className="h-full [perspective:1100px]">
      <motion.div
        onPointerMove={onPointerMove}
        onPointerLeave={reset}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={reduce ? undefined : { y: -lift }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className={cn("h-full", className)}
      >
        {children}
      </motion.div>
    </div>
  );
}
