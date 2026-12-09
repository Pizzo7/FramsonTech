import Image from "next/image";
import { visibleProjects } from "@/data/projects";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { sideFor } from "@/components/motion/reveal-side";

/** Home page "Selected Projects". Reads data/projects.ts and hides itself when nothing has show: true. */
export function SelectedProjects() {
  if (visibleProjects.length === 0) return null;
  return (
    <Section labelledBy="projects-title">
      <SectionHeading id="projects-title" eyebrow="Our work" title="Selected Projects" />
      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleProjects.map((p, i) => (
          <li key={p.name}>
            <Reveal from={sideFor(i)} delay={i * 0.06} className="h-full">
              <Card className="flex h-full flex-col overflow-hidden">
                {p.image && (
                  <div className="relative aspect-video border-b border-line bg-surface">
                    <Image src={p.image} alt={`Screenshot of ${p.name}`} fill className="object-cover" sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-bold text-navy">{p.name}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{p.summary}</p>
                  <p className="mt-3 text-sm font-medium text-navy">Our role: {p.role}</p>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-4 font-semibold text-brand hover:text-brand-hover">
                      Visit project <Icon name="arrow" className="h-4 w-4" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
