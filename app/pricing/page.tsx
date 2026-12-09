import type { Metadata } from "next";
import { visibleProducts, formatGhs, business } from "@/content/business";
import { PageHero, Section } from "@/components/ui/Section";
import { ButtonLink, ExternalButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/motion/Reveal";
import { sideFor } from "@/components/motion/reveal-side";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Prices for the Framson CV Builder and other services. Pay with Mobile Money or card.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Clear prices, no surprises"
        text="You always see the price before you start. Pay securely with Mobile Money or card."
      />
      <Section>
        <ul className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          {visibleProducts.map((p, i) => (
            <li key={p.id}>
              <Reveal from={sideFor(i)} delay={i * 0.06} className="h-full">
                <Card className="flex flex-col p-8">
                  <h2 className="text-xl font-bold text-navy">{p.name}</h2>
                  <p className="mt-2 text-muted">{p.summary}</p>
                  <p className="mt-6">
                    <span className="text-4xl font-extrabold tracking-tight text-navy">{formatGhs(p.priceGhs!)}</span>
                    <span className="ml-2 text-muted">{p.isDeposit ? "deposit" : p.id === "cv" ? "per CV" : ""}</span>
                  </p>
                  {p.turnaround && <p className="mt-1 text-sm font-medium text-brand">{p.turnaround}</p>}
                  <ul className="mt-6 flex-1 space-y-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3">
                        <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                        <span className="text-navy">{f}</span>
                      </li>
                    ))}
                  </ul>
                  <ButtonLink href={p.href} className="mt-8">
                    Get started
                  </ButtonLink>
                </Card>
              </Reveal>
            </li>
          ))}
          <li>
            <Reveal from="right" delay={0.12} className="h-full">
              <div className="flex h-full flex-col rounded-card bg-navy p-8 text-white">
                <h2 className="text-xl font-bold">Websites, software & IT</h2>
                <p className="mt-2 text-white/75">
                  Every project is different, so we price these after we understand what you need.
                </p>
                <ul className="mt-6 flex-1 space-y-3">
                  {["Websites & web apps", "Custom software & SaaS", "Mobile apps", "Networking & IT support"].map((f) => (
                    <li key={f} className="flex gap-3">
                      <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-brand-light" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <ExternalButton
                  href={business.contact.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="light"
                  className="mt-8"
                >
                  Ask for a quote
                </ExternalButton>
              </div>
            </Reveal>
          </li>
        </ul>
        <p className="mx-auto mt-10 flex max-w-2xl items-start justify-center gap-2 text-center text-sm text-muted">
          <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
          Payments are processed securely by Paystack. We never see your card number or Mobile Money PIN.
        </p>
      </Section>
    </>
  );
}
