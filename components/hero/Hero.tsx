import { Container } from "@/components/ui/Section";
import { DeviceShowcase } from "./DeviceShowcase";
import { HeroCta } from "./HeroCta";

/** Home page hero. Text and button fade up on load (CSS, so it works before JS loads). */
export function Hero() {
  // Top padding = fixed header (--header-h) + 40px (mobile) / 56px (md) / 64px (lg). No min-height.
  return (
    <section className="relative overflow-hidden border-b border-line bg-surface pt-[calc(var(--header-h)+2.5rem)] pb-10 md:pt-[calc(var(--header-h)+3.5rem)] lg:pt-[calc(var(--header-h)+4rem)] lg:pb-16">

      <Container className="relative grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <div>
          {/* Sized so it is always exactly four lines, from 360px phones up. */}
          <h1 className="fade-up text-[clamp(1.85rem,9.4vw,3.75rem)] leading-[1.06] font-extrabold tracking-tight whitespace-nowrap text-navy lg:text-[clamp(2.6rem,3.9vw,3.4rem)]">
            <span className="block">We Build</span>
            <span className="block">Software That</span>
            <span className="block">Moves Your</span>
            <span className="block text-royal">Business Forward.</span>
          </h1>
          <p
            className="fade-up mt-6 max-w-lg text-lg leading-relaxed text-pretty text-muted"
            style={{ ["--d" as string]: "120ms" }}
          >
            From modern websites to business systems, mobile apps, networking and IT support, we turn your ideas
            into digital solutions.
          </p>
          <div className="fade-up mt-9" style={{ ["--d" as string]: "220ms" }}>
            <HeroCta />
          </div>
        </div>

        <DeviceShowcase />
      </Container>
    </section>
  );
}
