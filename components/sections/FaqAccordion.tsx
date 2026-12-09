"use client";

import { useId, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { FaqItem } from "@/config/faq";
import { useMediaQuery } from "@/lib/use-browser";
import { cn } from "@/lib/cn";

/**
 * One-column accordion. Real <button>s with aria-expanded / aria-controls;
 * answers are role="region". Only one item open at a time; the first is open
 * by default on desktop. Up/Down/Home/End move between questions.
 * Height animates over 200ms (no animation with reduced motion).
 */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const base = useId();
  const desktop = useMediaQuery("(min-width: 1024px)");
  // undefined = the visitor has not chosen yet -> default (first open on desktop).
  const [chosen, setChosen] = useState<string | null | undefined>(undefined);
  const openId = chosen === undefined ? (desktop ? (items[0]?.id ?? null) : null) : chosen;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function onKey(e: React.KeyboardEvent, i: number) {
    const last = items.length - 1;
    const to = e.key === "ArrowDown" ? (i === last ? 0 : i + 1) : e.key === "ArrowUp" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (to === null) return;
    e.preventDefault();
    buttons.current[to]?.focus();
  }

  return (
    <ul className="space-y-3">
      {items.map((item, i) => {
        const open = openId === item.id;
        const btnId = `${base}-q-${item.id}`;
        const panelId = `${base}-a-${item.id}`;
        return (
          <li
            key={item.id}
            className={cn(
              "rounded-2xl border bg-white transition-colors duration-200 motion-reduce:transition-none",
              open ? "border-[#1D4ED8]" : "border-[#E2E8F0] hover:border-[#CBD5E1]",
            )}
          >
            <h3>
              <button
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                id={btnId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setChosen(open ? null : item.id)}
                onKeyDown={(e) => onKey(e, i)}
                className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left text-[17px] leading-snug font-semibold text-[#0B1B3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <span className="min-w-0">{item.question}</span>
                <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F8FF] text-[#1D4ED8]">
                  {open ? <Minus className="h-4 w-4" strokeWidth={2.5} /> : <Plus className="h-4 w-4" strokeWidth={2.5} />}
                </span>
              </button>
            </h3>
            {/* Grid-rows trick animates the height smoothly (0fr -> 1fr). */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              inert={!open}
              className={cn(
                "grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none",
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <p className="px-6 pb-5 text-base leading-[1.7] text-[#475569]">{item.answer}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
