import type { Metadata } from "next";
import { business, services } from "@/content/business";
import { PageHero, Section, SectionHeading } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { Card } from "@/components/ui/Card";
import { ContactCta } from "@/components/site/ContactCta";
import { ProofStrip } from "@/components/sections/ProofStrip";
import { HowWeWork } from "@/components/sections/HowWeWork";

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

      <HowWeWork id="about-how" />

      {/* Recent work strip, then the final call to action */}
      <ProofStrip />
      <ContactCta />
    </>
  );
}
