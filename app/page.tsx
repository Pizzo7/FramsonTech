import { cvDemo, getProduct } from "@/content/business";
import { Hero } from "@/components/hero/Hero";
import { OurServices } from "@/components/home/OurServices";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollVideo } from "@/components/ui/ScrollVideo";
import { ContactCta } from "@/components/site/ContactCta";
import { HowWeWork } from "@/components/sections/HowWeWork";
import { WhyFramson } from "@/components/sections/WhyFramson";
import { Faq } from "@/components/sections/Faq";
import { ProjectShowcase } from "@/components/work/ProjectShowcase";
import { BundlePromo } from "@/components/home/BundlePromo";
import { FoundedLine } from "@/components/home/FoundedLine";
import { StatsBand } from "@/components/home/StatsBand";

export default function HomePage() {
  const cv = getProduct("cv");

  return (
    <>
      <Hero />

      <OurServices />

      {/* CV BUILDER PROMO */}
      {cv?.priceGhs != null && (
        <section aria-labelledby="cv-title" className="relative overflow-hidden bg-navy-deep py-10 md:py-12 lg:py-14 text-white">
          <Container className="relative grid items-center gap-14 lg:grid-cols-2">
            <Reveal from="left">
              <h2 id="cv-title" className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                Create a clean, professional CV right from your phone
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-white/75">
                Fill in simple steps, watch your CV take shape, and download a clean PDF when you are happy
                with it.
              </p>
              <ul className="mt-7 space-y-3">
                {cv.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-brand-light" />
                    <span className="text-white/90">{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-9">
                <ButtonLink href={cv.href} variant="light">
                  Build your CV
                  <Icon name="arrow" className="h-4 w-4" />
                </ButtonLink>
              </div>
            </Reveal>
            <Reveal from="right" delay={0.1}>
              {/* Plays on its own when scrolled into view (muted, looping), like the service cards. */}
              <ScrollVideo src={cvDemo.video} poster={cvDemo.poster} label={cvDemo.title} description={cvDemo.description} className="rounded-2xl border border-white/15" />
            </Reveal>
          </Container>
        </section>
      )}


      {/* OUR WORK: first 3 projects from data/projects.ts (hidden if none have show: true) */}
      <ProjectShowcase variant="home" />

      {/* STATS BAND (config/stats.ts) — hidden with fewer than 3 stats */}
      <StatsBand />

      {/* HOW WE WORK (config/process.ts) */}
      <HowWeWork />

      {/* WHY CHOOSE FRAMSON (config/why-us.ts) */}
      <WhyFramson />

      {/* FAQ (config/faq.ts) — white, after the soft-blue Why section */}
      <Faq page="home" />

      {/* DATA BUNDLE STORE PROMO (config/bundle-promo.ts) */}
      <BundlePromo />

      {/* Who started Framson, linking to the About page (config/founders.ts) */}
      <FoundedLine />

      <ContactCta />
    </>
  );
}
