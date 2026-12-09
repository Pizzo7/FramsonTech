import type { Metadata } from "next";
import { business, getProduct, formatGhs } from "@/content/business";
import { Container } from "@/components/ui/Section";
import { ExternalButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { HowItWorksCard } from "@/components/cv/HowItWorksCard";

export const metadata: Metadata = {
  title: "CV Builder",
  description:
    "Build a clean, professional CV that applicant tracking systems can read. Free to build and preview. Pay GHS 20 to download a PDF.",
  alternates: { canonical: "/cv-builder" },
};

const STEPS = [
  "Personal details",
  "Summary",
  "Education",
  "Experience",
  "Skills",
  "Certifications",
  "Projects",
  "Referees (optional)",
];

// Stage 1: landing page with the price. The builder itself arrives in Stage 2.
// Deliberately calm: no 3D and no heavy animation on this page.
export default function CvBuilderPage() {
  const cv = getProduct("cv")!;
  return (
    <div className="bg-surface pb-20">
      {/* Top section: header height + 40px / 48px / 56px. No min-height. */}
      <div className="pt-[calc(var(--header-h)+2.5rem)] pb-8 md:pt-[calc(var(--header-h)+3rem)] lg:pt-[calc(var(--header-h)+3.5rem)] lg:pb-12">
        <Container className="max-w-5xl">
          <HowItWorksCard startHref="#upload" />
        </Container>
      </div>

      <Container className="max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight text-balance text-navy sm:text-5xl">
          Build a clean, professional CV
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{cv.summary}</p>

        <div className="mt-8 rounded-card border border-line bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-muted">Price</p>
              <p className="text-4xl font-extrabold tracking-tight text-navy">
                {formatGhs(cv.priceGhs!)} <span className="text-base font-medium text-muted">per CV</span>
              </p>
            </div>
            <p className="text-sm text-muted">Building and previewing are free. You only pay to download.</p>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {cv.features.map((f) => (
              <li key={f} className="flex gap-3 text-navy">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <h2 className="mt-12 text-xl font-bold text-navy">What you will fill in</h2>
        <ol className="mt-4 grid gap-2 sm:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-3 rounded-btn bg-white px-4 py-3 border border-line">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-surface text-sm font-bold text-navy">
                {i + 1}
              </span>
              <span className="font-medium text-navy">{s}</span>
            </li>
          ))}
        </ol>

        <div id="upload" className="mt-12 rounded-card border border-dashed border-line bg-white p-6 text-center sm:p-8">
          <p className="font-semibold text-navy">The CV builder is almost ready.</p>
          <p className="mt-2 text-muted">Need a CV now? Send us a message and we will help.</p>
          <ExternalButton
            href={`${business.contact.whatsapp.href}?text=${encodeURIComponent("Hello, I would like help with my CV.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6"
          >
            <Icon name="whatsapp" className="h-5 w-5" />
            Message us on WhatsApp
          </ExternalButton>
        </div>

        <p className="mt-8 flex items-start gap-2 text-sm text-muted">
          <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0" />
          We never ask for a photo, date of birth or ID number. A good CV can help you stand out, but no CV can
          guarantee a job.
        </p>
      </Container>
    </div>
  );
}
