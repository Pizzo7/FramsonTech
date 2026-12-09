import type { Metadata } from "next";
import { getProduct, formatGhs } from "@/content/business";
import { Container } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { HowItWorksCard } from "@/components/cv/HowItWorksCard";
import { CvBuilder } from "@/components/cv/builder/CvBuilder";
import { Faq } from "@/components/sections/Faq";

export const metadata: Metadata = {
  title: "CV Builder",
  description:
    "Build a clean, professional CV that applicant tracking systems can read. Free to build and preview. Pay GHS 20 to download a PDF.",
  alternates: { canonical: "/cv-builder" },
};

// CV Builder page: demo card, then the 4-step builder. Calm: no 3D and no heavy animation.
export default function CvBuilderPage() {
  const cv = getProduct("cv")!;
  return (
    <>
    <div className="bg-surface pb-10 md:pb-12 lg:pb-14">
      {/* Top section: shared page-top spacing. No min-height. */}
      <div className="page-top">
        <Container className="max-w-5xl">
          <HowItWorksCard startHref="#upload" />
        </Container>
      </div>

      <Container className="max-w-5xl">
        <h1 className="text-3xl font-bold tracking-tight text-balance text-navy sm:text-4xl">Build a clean, professional CV</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{cv.summary}</p>

        {/* The builder: 1 Upload · 2 AI refine · 3 Preview · 4 Download */}
        <section id="upload" aria-label="CV builder" className="mt-8 rounded-card border border-line bg-white p-5 sm:p-8">
          <CvBuilder priceLabel={formatGhs(cv.priceGhs!)} />
        </section>

        <p className="mt-8 flex items-start gap-2 text-sm text-muted">
          <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0" />
          We never ask for a photo, date of birth or ID number. A good CV can help you stand out, but no CV can
          guarantee a job.
        </p>
      </Container>
    </div>

    {/* CV questions only (page: "cv" or "both" in config/faq.ts) */}
    <Faq page="cv" />
    </>
  );
}
