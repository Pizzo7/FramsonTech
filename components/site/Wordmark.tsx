import Image from "next/image";
import Link from "next/link";
import { business } from "@/content/business";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";

/**
 * Framson logo mark + "FramsonTech" (config/brand.ts) in the wordmark font (lib/fonts.ts).
 * First part Sora 700, second part Sora 600; 20px on mobile, 22px from 768px.
 * variant="footer" is for the dark footer: white + light blue, with a 40px mark.
 * The whole thing links to the home page and is read out as the full company name.
 */
export function Wordmark({ variant = "header", className }: { variant?: "header" | "footer"; className?: string }) {
  const footer = variant === "footer";
  const { first, second } = brand.wordmark;
  return (
    <Link
      href="/"
      aria-label={`${business.name}, home`}
      className={cn("inline-flex shrink-0 items-center gap-2.5 overflow-visible rounded-sm", className)}
    >
      <Image
        src={footer ? "/brand/logo/framson-mark-white.svg" : "/brand/logo/framson-mark.svg"}
        alt=""
        width={68}
        height={66}
        priority
        unoptimized
        className={cn("w-auto shrink-0 object-contain", footer ? "h-10" : "h-8")}
      />
      <span data-wordmark className="font-(family-name:--font-wordmark) text-[20px] leading-none tracking-[-0.02em] whitespace-nowrap md:text-[22px]">
        <span className={cn("font-bold", footer ? "text-white" : "text-navy")}>{first}</span>
        <span className={cn("font-semibold", footer ? "text-[#60A5FA]" : "text-[#1D4ED8]")}>{second}</span>
      </span>
    </Link>
  );
}
