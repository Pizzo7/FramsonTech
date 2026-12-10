import { Container } from "@/components/ui/Section";
import { ServiceImageCards } from "./ServiceImageCards";
import { ServiceStack } from "./ServiceStack";

/** Home "Our Services": heading, then a swipeable stack on phones and a grid from 768px. */
export function OurServices() {
  return (
    <section id="services" aria-labelledby="our-services-title" className="py-10 max-md:pb-14 md:py-12 lg:py-14">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="our-services-title"
            className="text-3xl font-extrabold tracking-tight text-balance text-navy sm:text-4xl lg:text-[2.75rem]"
          >
            Our <span className="text-royal">Services</span>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-pretty text-muted">
            Technology that helps your business build, automate and grow.
          </p>
        </div>
        <ServiceStack />
        <ServiceImageCards />
      </Container>
    </section>
  );
}
