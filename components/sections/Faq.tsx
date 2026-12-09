import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { faqFor, faqSection as cfg } from "@/config/faq";
import { contactInfo } from "@/config/contact";
import { cn } from "@/lib/cn";
import { FaqAccordion } from "./FaqAccordion";

/**
 * "Questions we often get". Shows only enabled items for the page
 * (config/faq.ts) and adds matching FAQPage structured data for search engines.
 * Hidden when there are no items for the page.
 */
export function Faq({ page, tone = "white", id = `faq-${page}` }: { page: "home" | "cv"; tone?: "white" | "soft"; id?: string }) {
  const items = faqFor(page);
  if (items.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  return (
    <section aria-labelledby={id} className={cn("py-10 md:py-12 lg:py-16", tone === "soft" ? "bg-[#F4F8FF]" : "bg-white")}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto w-full max-w-[820px] px-4 md:px-8">
        <div className="text-center">
          <p className="text-[13px] font-semibold tracking-[0.08em] text-[#1D4ED8] uppercase">{cfg.label}</p>
          <h2 id={id} className="mt-3 text-[28px] leading-tight font-bold text-[#0B1B3F] md:text-4xl">
            {cfg.heading}
          </h2>
          <p className="mt-4 text-base leading-[1.6] text-[#475569]">{cfg.text}</p>
        </div>

        <div className="mt-8">
          <FaqAccordion items={items} />
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-4">
          <p className="font-semibold text-[#0B1B3F]">{cfg.stillTitle}</p>
          <a
            href={contactInfo.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${cfg.whatsappButton} (opens in a new tab)`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 font-semibold text-white transition-colors duration-150 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] motion-reduce:transition-none"
          >
            <MessageCircle aria-hidden="true" className="h-4 w-4" />
            {cfg.whatsappButton}
          </a>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-sm px-1 font-semibold text-[#1D4ED8] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            {cfg.enquiryLink}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
