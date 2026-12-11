"use client";

import { motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export const STEP_LABELS = ["Upload", "AI refine", "Preview", "Download"] as const;

/**
 * Circle stepper: 1 Upload · 2 AI refine · 3 Preview · 4 Download, joined by a line.
 * Done: solid blue with a white tick (it pops in). Current: blue with its number
 * and a slow ring pulse. Next: white with a grey border.
 * The line fills with blue from left to right when the step changes.
 * Done steps can be clicked to go back (if `canGo` allows); later steps cannot.
 * From 640px the labels sit under the circles; on phones only the current one shows.
 */
export function StepBar({ current, canGo, onGo }: { current: number; canGo: (n: number) => boolean; onGo: (n: number) => void }) {
  const reduce = useReducedMotion();

  return (
    <nav aria-label="CV builder steps">
      <ol className="flex items-start">
        {STEP_LABELS.map((label, i) => {
          const n = i + 1;
          const done = n < current;
          const active = n === current;
          const clickable = done && canGo(n);
          const circle = (
            <span className="relative flex h-9 w-9 items-center justify-center sm:h-10 sm:w-10">
              {/* Slow, soft ring pulse on the current step */}
              {active && !reduce && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[#1D4ED8]"
                  initial={{ opacity: 0.25, scale: 1 }}
                  animate={{ opacity: 0, scale: 1.6 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              <span
                className={cn(
                  "relative flex h-full w-full items-center justify-center rounded-full border-2 text-sm font-bold transition-colors duration-300",
                  done || active ? "border-[#1D4ED8] bg-[#1D4ED8] text-white" : "border-[#E2E8F0] bg-white text-[#475569]",
                )}
              >
                {done ? (
                  <motion.span
                    key="tick"
                    initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 18 }}
                    className="flex"
                  >
                    <Icon name="check" className="h-4 w-4 sm:h-5 sm:w-5" />
                  </motion.span>
                ) : (
                  n
                )}
              </span>
            </span>
          );

          return (
            <li key={label} aria-current={active ? "step" : undefined} className={cn("relative flex flex-col items-center", i < STEP_LABELS.length - 1 ? "flex-1" : "flex-none")}>
              <div className="flex w-full items-center">
                {clickable ? (
                  <button
                    type="button"
                    onClick={() => onGo(n)}
                    aria-label={`Go back to step ${n}: ${label}`}
                    className="cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#1D4ED8]"
                  >
                    {circle}
                  </button>
                ) : (
                  <span>
                    {circle}
                    <span className="sr-only">
                      Step {n}: {label}
                      {done ? " (done)" : active ? " (current)" : ""}
                    </span>
                  </span>
                )}
                {/* The line to the next circle; fills blue once this step is done. */}
                {i < STEP_LABELS.length - 1 && (
                  <span aria-hidden="true" className="relative mx-1.5 h-[3px] flex-1 overflow-hidden rounded-full bg-[#E2E8F0] sm:mx-2">
                    <motion.span
                      className="absolute inset-0 origin-left rounded-full bg-[#1D4ED8]"
                      initial={false}
                      animate={{ scaleX: done ? 1 : 0 }}
                      transition={{ duration: reduce ? 0 : 0.4, ease: [0.4, 0, 0.2, 1] }}
                    />
                  </span>
                )}
              </div>
              {/* Labels under the circles from 640px (centred on the circle) */}
              <span
                aria-hidden="true"
                className={cn(
                  "mt-2 hidden w-24 text-center text-sm font-semibold sm:block",
                  i < STEP_LABELS.length - 1 ? "self-start -ml-7" : "-mr-7 self-end",
                  active ? "text-[#0B1B3F]" : done ? "text-[#1D4ED8]" : "text-[#475569]",
                )}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
      {/* Phones: only the current step's label */}
      <p className="mt-3 text-center text-sm font-semibold text-[#0B1B3F] sm:hidden" aria-hidden="true">
        Step {current} of {STEP_LABELS.length} · {STEP_LABELS[current - 1]}
      </p>
    </nav>
  );
}
