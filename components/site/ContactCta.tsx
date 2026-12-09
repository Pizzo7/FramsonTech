import { business, home } from "@/content/business";
import { ButtonLink, ExternalButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";

export function ContactCta() {
  return (
    <section aria-labelledby="cta-title" className="pb-10 md:pb-12 lg:pb-14">
      <Container>
        <Reveal from="left">
          <div className="relative overflow-hidden rounded-card bg-navy px-6 py-12 text-center text-white sm:px-12 md:py-14">
            <h2 id="cta-title" className="relative text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Have a project in mind? Let&apos;s build it together.
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/80">
              Send us a message on WhatsApp or give us a call. We are based in {business.location}.
            </p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/contact" variant="light">
                {home.primaryCta.label}
                <Icon name="arrow" className="h-4 w-4" />
              </ButtonLink>
              <ExternalButton href={business.contact.phone.href} variant="outline-light">
                <Icon name="phone" className="h-4 w-4" />
                Call {business.contact.phone.display}
              </ExternalButton>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
