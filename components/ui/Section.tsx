import { cn } from "@/lib/cn";

/** One centred container for every section: 1180px max, 20px sides on mobile, 32px on desktop. */
export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1180px] px-5 md:px-8", className)}>{children}</div>;
}

export function Section({
  id,
  className,
  children,
  labelledBy,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-10 md:py-12 lg:py-14", className)}>
      <Container>{children}</Container>
    </section>
  );
}

/** Small label above a heading (soft blue pill). */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold tracking-wide text-brand uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  text,
  align = "center",
  dark = false,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "center" | "left";
  dark?: boolean;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && <Eyebrow className={dark ? "bg-white/10 text-brand-light" : undefined}>{eyebrow}</Eyebrow>}
      <h2
        id={id}
        className={cn(
          eyebrow && "mt-4",
          "text-3xl font-bold tracking-tight text-balance sm:text-4xl",
          dark ? "text-white" : "text-navy",
        )}
      >
        {title}
      </h2>
      {text && (
        <p className={cn("mt-4 text-lg leading-relaxed text-pretty", dark ? "text-white/80" : "text-muted")}>
          {text}
        </p>
      )}
    </div>
  );
}

/** Page header used at the top of inner pages. */
export function PageHero({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <section className="page-top border-b border-line bg-surface">
      <Container>
        {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance text-navy sm:text-5xl">
          {title}
        </h1>
        {text && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-muted">{text}</p>}
      </Container>
    </section>
  );
}
