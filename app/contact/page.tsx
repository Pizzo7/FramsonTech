import type { Metadata } from "next";
import { Suspense } from "react";
import { business } from "@/content/business";
import { contactPage } from "@/config/contact";
import { ContactPanel } from "@/components/contact/ContactPanel";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${business.name} on WhatsApp or by phone. Based in ${business.location}.`,
  alternates: { canonical: "/contact" },
};

/**
 * Contact page: centred header, then one split card.
 * Desktop: navy panel (5/12) left, white form (7/12) right.
 * Mobile: the form first, then the navy panel.
 */
export default function ContactPage() {
  const c = contactPage;
  return (
    <section
      aria-labelledby="contact-title"
      className="bg-surface pt-[calc(var(--header-h)+40px)] pb-10 lg:pt-[calc(var(--header-h)+64px)] lg:pb-16"
    >
      <div className="mx-auto w-full max-w-[1100px] px-4 md:px-8">
        <div className="mx-auto max-w-[560px] text-center">
          <p className="text-[13px] font-semibold tracking-[0.08em] text-brand uppercase">{c.label}</p>
          <h1 id="contact-title" className="mt-3 text-[28px] leading-tight font-bold text-navy md:text-4xl">
            {c.heading}
          </h1>
          <p className="mt-4 text-base leading-[1.6] text-muted">{c.text}</p>
        </div>

        <div className="mt-12 grid overflow-hidden rounded-3xl border border-line bg-white shadow-[0_12px_32px_rgba(11,27,63,0.08)] lg:grid-cols-12">
          <div className="lg:order-2 lg:col-span-7">
            <div className="p-6 lg:p-12">
              <h2 className="text-2xl font-bold text-navy">{c.form.title}</h2>
              <p className="mt-2 text-base leading-[1.6] text-muted">{c.form.text}</p>
              <div className="mt-8">
                <Suspense fallback={<div className="h-[560px]" />}>
                  <ContactForm />
                </Suspense>
              </div>
            </div>
          </div>
          <div className="lg:order-1 lg:col-span-5">
            <ContactPanel />
          </div>
        </div>
      </div>
    </section>
  );
}
