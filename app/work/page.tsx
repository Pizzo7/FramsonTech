import type { Metadata } from "next";
import Image from "next/image";
import { visibleProjects as projects } from "@/data/projects";
import { PageHero, Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "Work",
  description: "Projects and case studies by Framson Technologies.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHero eyebrow="Our work" title="Projects we have built" />
      <Section>
        {projects.length === 0 ? (
          <Reveal from="left">
            <div className="mx-auto max-w-xl rounded-card border border-line bg-surface px-6 py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-btn border border-line bg-white text-navy">
                <Icon name="build" className="h-6 w-6" />
              </span>
              <h2 className="mt-6 text-2xl font-bold text-navy">Case studies coming soon</h2>
              <p className="mt-3 text-muted">
                We are preparing detailed write-ups of our projects. In the meantime, we are happy to talk
                about what we can build for you.
              </p>
              <ButtonLink href="/contact" className="mt-8">
                Start a conversation
              </ButtonLink>
            </div>
          </Reveal>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2">
            {projects.map((p) => (
              <li key={p.name}>
                <Card className="overflow-hidden">
                  {p.image && (
                    <div className="relative aspect-video">
                      <Image src={p.image} alt={`Screenshot of ${p.name}`} fill className="object-cover" sizes="(min-width: 768px) 50vw, 100vw" />
                    </div>
                  )}
                  <div className="p-7">
                    <h2 className="text-xl font-bold text-navy">{p.name}</h2>
                    <p className="mt-2 text-muted">{p.summary}</p>
                    <p className="mt-3 text-sm font-medium text-navy">Our role: {p.role}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 font-semibold text-brand">
                        Visit project <Icon name="arrow" className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
