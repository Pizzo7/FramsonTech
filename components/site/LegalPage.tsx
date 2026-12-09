import { Container } from "@/components/ui/Section";

/** Wrapper for Privacy, Terms and Refund pages. Shows a DRAFT banner. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="page-top pb-10 md:pb-12 lg:pb-14">
      <Container className="max-w-3xl">
        <div role="note" className="rounded-btn border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Draft — awaiting legal review.</strong> This page has not yet been checked by a lawyer. Text
          marked <TBC>like this</TBC> still needs a decision from the business owner.
        </div>
        <h1 className="mt-8 text-4xl font-bold tracking-tight text-navy">{title}</h1>
        <div className="legal mt-4">{children}</div>
      </Container>
    </div>
  );
}

/** Marks text the owner still needs to confirm. */
export function TBC({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-amber-100 px-1 text-amber-900">[{children}]</mark>;
}
