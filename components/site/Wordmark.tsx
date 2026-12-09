import Image from "next/image";
import Link from "next/link";
import { business } from "@/content/business";
import { cn } from "@/lib/cn";

/**
 * Framson logo mark + "Framson Technologies" in the wordmark font (lib/fonts.ts).
 * "Framson" Sora 700, "Technologies" Sora 600; 19px on mobile, 22px from 768px.
 * tone="light" is for dark backgrounds (footer): white + light blue.
 * The whole thing links to the home page.
 */
export function Wordmark({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const light = tone === "light";
  return (
    <Link
      href="/"
      aria-label={`${business.name}, home`}
      className={cn("inline-flex shrink-0 items-center gap-[10px] rounded-[4px]", className)}
    >
      <Image
        src={light ? "/brand/logo/framson-mark-white.svg" : "/brand/logo/framson-mark.svg"}
        alt=""
        width={34}
        height={33}
        priority
        unoptimized
        className="h-8 w-auto shrink-0"
      />
      <span className="font-[family-name:var(--font-wordmark)] text-[19px] leading-none tracking-[-0.02em] whitespace-nowrap md:text-[22px]">
        <span className={cn("font-bold", light ? "text-white" : "text-[#0B1B3F]")}>Framson</span>{" "}
        <span className={cn("font-semibold", light ? "text-[#60A5FA]" : "text-[#1D4ED8]")}>Technologies</span>
      </span>
    </Link>
  );
}
