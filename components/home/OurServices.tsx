import fs from "node:fs";
import path from "node:path";
import { serviceCards, services } from "@/content/business";
import { Container } from "@/components/ui/Section";
import { ServicesGrid, type ServiceCardData } from "./ServicesGrid";

/** Checks at build time whether a file exists in /public. */
function publicFileExists(urlPath: string) {
  return fs.existsSync(path.join(process.cwd(), "public", urlPath));
}

export function OurServices() {
  const items: ServiceCardData[] = serviceCards.map((card) => {
    const svc = services.find((s) => s.slug === card.slug)!;
    return {
      ...card,
      video: svc.video,
      poster: svc.poster && publicFileExists(svc.poster) ? svc.poster : null,
    };
  });

  return (
    <section id="services" aria-labelledby="our-services-title" className="py-20 md:py-28">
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
        <ServicesGrid items={items} />
      </Container>
    </section>
  );
}
