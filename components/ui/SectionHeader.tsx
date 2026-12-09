import { cn } from "@/lib/cn";

/**
 * Section header: small blue uppercase label, bold navy heading,
 * a 48px x 4px solid blue accent bar, and one grey line of text.
 */
export function SectionHeader({
  id,
  label,
  title,
  text,
  as: Tag = "h2",
  dark = false,
  className,
}: {
  id: string;
  label: string;
  title: string;
  text?: string;
  as?: "h1" | "h2";
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      <p className={cn("text-xs font-semibold tracking-[0.14em] uppercase", dark ? "text-[#93C5FD]" : "text-[#1D4ED8]")}>{label}</p>
      <Tag id={id} className={cn("mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl", dark ? "text-white" : "text-[#0B1B3F]")}>
        {title}
      </Tag>
      <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-12 bg-[#1D4ED8]" />
      {text && <p className={cn("mt-4 text-lg", dark ? "text-white/80" : "text-[#475569]")}>{text}</p>}
    </div>
  );
}
