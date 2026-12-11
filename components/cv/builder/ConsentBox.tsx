"use client";

import Link from "next/link";
import { useImperativeHandle, useRef, type Ref } from "react";
import { cn } from "@/lib/cn";
import { CONSENT_TEXT } from "@/lib/cv/consent";

export type ConsentBoxHandle = {
  /** Move focus to the checkbox and give the box a short red pulse (no movement if reduced motion is on). */
  draw: () => void;
};

/**
 * The consent checkbox. Unticked by default. The whole text is the label;
 * the Privacy Policy link opens in a new tab and does not toggle the box.
 */
export function ConsentBox({
  id,
  checked,
  attention,
  onChange,
  className,
  ref,
}: {
  id: string;
  checked: boolean;
  /** Show the red outline (after a blocked "continue"). */
  attention: boolean;
  onChange: (v: boolean) => void;
  className?: string;
  ref?: Ref<ConsentBoxHandle>;
}) {
  const box = useRef<HTMLLabelElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    draw() {
      input.current?.focus();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      box.current?.animate(
        [
          { boxShadow: "0 0 0 0 rgba(220, 38, 38, 0)" },
          { boxShadow: "0 0 0 5px rgba(220, 38, 38, 0.3)" },
          { boxShadow: "0 0 0 0 rgba(220, 38, 38, 0)" },
        ],
        { duration: 600, iterations: 2, easing: "ease-out" },
      );
    },
  }));

  return (
    <label
      ref={box}
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-btn border bg-white p-4 text-sm leading-relaxed text-navy transition-colors duration-150",
        attention && !checked ? "border-[#DC2626]" : "border-line",
        className,
      )}
    >
      <input
        ref={input}
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-px h-6 w-6 shrink-0 cursor-pointer accent-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      />
      <span>
        {CONSENT_TEXT}{" "}
        <Link
          href="/privacy#cv-ai"
          target="_blank"
          rel="noopener"
          onClick={(e) => e.stopPropagation()}
          className="font-semibold text-brand underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Privacy Policy
        </Link>
        .
      </span>
    </label>
  );
}
