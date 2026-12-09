import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden bg-surface page-top pb-10 md:pb-12 lg:pb-14">
      <Container className="relative max-w-xl text-center">
        <p className="text-8xl font-extrabold tracking-tight text-navy">
          404
        </p>
        <h1 className="mt-4 text-3xl font-bold text-navy">We couldn&apos;t find that page</h1>
        <p className="mt-3 text-muted">The link may be broken, or the page may have moved.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/">Go to the home page</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Contact us
          </ButtonLink>
        </div>
      </Container>
    </div>
  );
}
