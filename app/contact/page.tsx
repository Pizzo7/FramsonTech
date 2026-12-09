import type { Metadata } from "next";
import { Suspense } from "react";
import { business } from "@/content/business";
import { PageHero, Section } from "@/components/ui/Section";
import { Icon, type IconKey } from "@/components/ui/Icon";
import { ContactForm } from "@/components/site/ContactForm";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${business.name} on WhatsApp or by phone. Based in ${business.location}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact } = business;
  const items: { icon: IconKey; label: string; value: string; href?: string; external?: boolean }[] = [
    { icon: "whatsapp", label: "WhatsApp", value: contact.whatsapp.display, href: contact.whatsapp.href, external: true },
    { icon: "phone", label: "Phone", value: contact.phone.display, href: contact.phone.href },
    ...(contact.email ? [{ icon: "mail" as const, label: "Email", value: contact.email, href: `mailto:${contact.email}` }] : []),
    { icon: "pin", label: "Location", value: business.location },
    ...(business.hours ? [{ icon: "clock" as const, label: "Hours", value: business.hours }] : []),
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's build together"
        text="Tell us what you need. The quickest way to reach us is WhatsApp."
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <Reveal from="left">
            <h2 className="text-2xl font-bold text-navy">Reach us directly</h2>
            <ul className="mt-6 grid gap-4">
              {items.map((it) => {
                const inner = (
                  <>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-btn bg-brand-tint text-brand">
                      <Icon name={it.icon} className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm text-muted">{it.label}</span>
                      <span className="block text-lg font-semibold text-navy">{it.value}</span>
                    </span>
                  </>
                );
                const cls = "flex h-full items-center gap-4 rounded-card p-5";
                return (
                  <li key={it.label}>
                    <Card strength={4}>
                      {it.href ? (
                        <a href={it.href} {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={cls}>
                          {inner}
                        </a>
                      ) : (
                        <div className={cls}>{inner}</div>
                      )}
                    </Card>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal from="right" delay={0.1}>
            <div className="rounded-card border border-line bg-surface p-6 sm:p-10">
              <h2 className="text-2xl font-bold text-navy">Send us a message</h2>
              <p className="mt-2 text-muted">Fill this in and we will open WhatsApp with your message ready.</p>
              <div className="mt-8">
                <Suspense fallback={<div className="h-96" />}>
                  <ContactForm />
                </Suspense>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
