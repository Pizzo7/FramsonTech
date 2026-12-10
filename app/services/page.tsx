import type { Metadata } from "next";
import { business, services } from "@/content/business";
import { serviceNamesSentence } from "@/config/services";
import { OldAnchorRedirect } from "@/components/site/OldAnchorRedirect";
import { Container } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollVideo } from "@/components/ui/ScrollVideo";
import { ContactCta } from "@/components/site/ContactCta";
import { ProjectShowcase } from "@/components/work/ProjectShowcase";
import { ServiceTabs } from "@/components/site/ServiceTabs";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Services",
  description: `${serviceNamesSentence} in ${business.location}.`,
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      {/* Intro: shared page-top spacing */}
      <section className="page-top bg-white">
        <Container>
          <h1 className="max-w-[640px] text-[32px] leading-[1.15] font-bold tracking-tight text-balance text-navy md:text-[44px]">
            Everything your business needs to work smarter
          </h1>
          <p className="mt-4 max-w-[640px] text-lg leading-relaxed text-pretty text-muted">
            From your first website to the systems and network that run your business every day.
          </p>
        </Container>
      </section>

      <OldAnchorRedirect />
      <ServiceTabs tabs={services.map((s) => ({ id: s.slug, label: s.tabLabel }))} />

      {services.map((s, i) => {
        const videoRight = i % 2 === 0;
        return (
          <section
            key={s.slug}
            id={s.slug}
            aria-labelledby={`${s.slug}-title`}
            className={cn("scroll-mt-[calc(var(--header-h)+16px)] py-10 md:py-12 lg:py-14", i % 2 === 1 ? "bg-surface" : "bg-white")}
          >
            <Container>
              {/* Mobile: video first, then text. Desktop: two equal columns, video side alternates. */}
              <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                <Reveal from={videoRight ? "right" : "left"} className={cn(videoRight && "lg:order-2")}>
                  <ScrollVideo
                    src={s.video}
                    poster={s.poster}
                    label={`${s.title} video`}
                    fit="contain"
                    playRatio={0.35}
                    priority={i === 0}
                    sizes="(min-width: 1180px) 558px, (min-width: 1024px) 50vw, 100vw"
                    className="rounded-xl border border-line"
                  />
                </Reveal>
                <Reveal from={videoRight ? "left" : "right"} delay={0.05} className={cn(videoRight && "lg:order-1")}>
                  <h2 id={`${s.slug}-title`} className="text-[30px] leading-tight font-bold tracking-tight text-balance text-navy">
                    {s.title}
                  </h2>
                  <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-muted">{s.summary}</p>
                  <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {s.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 leading-6 text-navy">
                        <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-navy" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <ButtonLink href={`/contact?service=${s.slug}`} className="mt-8">
                    Discuss your project
                    <Icon name="arrow" className="h-4 w-4" />
                  </ButtonLink>
                </Reveal>
              </div>
            </Container>
          </section>
        );
      })}

      {/* The same project cards as the home page, then the final call to action */}
      <ProjectShowcase variant="home" />
      <ContactCta />
    </>
  );
}
