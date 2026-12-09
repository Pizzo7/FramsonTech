import type { Metadata } from "next";
import { business, services, process } from "@/content/business";
import { PageHero, Section, SectionHeading } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { sideFor } from "@/components/motion/reveal-side";
import { Card } from "@/components/ui/Card";
import { ContactCta } from "@/components/site/ContactCta";

export const metadata: Metadata = {
  title: "About",
  description: `${business.name}: ${business.line} Based in ${business.location}.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title={business.line} text={business.about ?? undefined} />

      <Section labelledBy="about-what">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal from="left">
            <SectionHeading
              id="about-what"
              align="left"
              eyebrow={business.tagline}
              title={`${business.name}, ${business.location}`}
              text="We help businesses use technology well, from building software and apps to setting up networks and keeping computers running."
            />
          </Reveal>
          <Reveal from="right" delay={0.1}>
            <ul className="grid gap-3">
              {services.map((s) => (
                <li key={s.slug}>
                  <Card className="flex items-center gap-4 p-5" strength={3}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-btn bg-brand-tint text-brand">
                      <Icon name={s.icon} className="h-5 w-5" />
                    </span>
                    <span className="font-semibold text-navy">{s.title}</span>
                  </Card>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      <Section className="bg-surface" labelledBy="about-how">
        <SectionHeading id="about-how" eyebrow="How we work" title="Discuss. Plan. Build. Support." />
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((step, i) => (
            <li key={step.title}>
              <Reveal from={sideFor(i)} delay={i * 0.06} className="h-full">
                <Card className="p-6">
                  <p className="text-sm font-bold text-brand">Step {i + 1}</p>
                  <h3 className="mt-2 text-lg font-bold text-navy">{step.title}</h3>
                  <p className="mt-2 text-muted">{step.text}</p>
                </Card>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      <div className="pt-10 md:pt-12 lg:pt-14">
        <ContactCta />
      </div>
    </>
  );
}
