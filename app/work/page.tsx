import type { Metadata } from "next";
import { ProjectShowcase } from "@/components/work/ProjectShowcase";
import { visibleProjects } from "@/data/projects";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Our Work",
  description: "Systems Framson Technologies has designed and built.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  if (visibleProjects.length === 0) {
    return (
      <section className="page-top">
        <Container className="max-w-xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">Our work</h1>
          <p className="mt-3 text-muted">Project write-ups are coming soon. In the meantime, we are happy to talk about what we can build for you.</p>
          <ButtonLink href="/contact" className="mt-8">
            Start a conversation
          </ButtonLink>
        </Container>
      </section>
    );
  }
  return <ProjectShowcase variant="page" />;
}
