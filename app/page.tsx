import { showreel, cvDemo, getProduct } from "@/content/business";
import { Hero } from "@/components/hero/Hero";
import { OurServices } from "@/components/home/OurServices";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { DemoVideo } from "@/components/cv/DemoVideo";
import { ContactCta } from "@/components/site/ContactCta";
import { HowWeWork } from "@/components/sections/HowWeWork";
import { WhyFramson } from "@/components/sections/WhyFramson";
import { ProjectShowcase } from "@/components/work/ProjectShowcase";
import { BundlePromo } from "@/components/home/BundlePromo";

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
              <DemoVideo src={cvDemo.video} poster={cvDemo.poster} label={cvDemo.title} description={cvDemo.description} onDark />
            </Reveal>
          </Container>
        </section>
      )}

      {/* SHOWREEL */}
      <Section labelledBy="showreel-title" className="bg-surface">
        <SectionHeading
          id="showreel-title"
          title={showreel.title}
          text="A short look at the kind of digital products we design and build."
        />
        <Reveal from="right" className="mx-auto mt-10 max-w-4xl">
          <VideoPlayer
            src={showreel.video}
            poster={showreel.poster}
            title="Framson Technologies showreel"
            sizes="(min-width: 1024px) 896px, 100vw"
            className="shadow-soft"
          />
        </Reveal>
      </Section>

      {/* OUR WORK: first 3 projects from data/projects.ts (hidden if none have show: true) */}
      <ProjectShowcase variant="home" />

      {/* HOW WE WORK (config/process.ts) */}
      <HowWeWork />

      {/* WHY CHOOSE FRAMSON (config/why-us.ts) */}
      <WhyFramson />

      {/* DATA BUNDLE STORE PROMO (config/bundle-promo.ts) */}
      <BundlePromo />

      <ContactCta />
    </>
  );
}
