import { cn } from "@/lib/cn";

/**
 * Section header: bold navy heading, a 48px x 4px solid blue accent bar,
 * and one grey line of text.
 */
export function SectionHeader({
  id,
  title,
  text,
  as: Tag = "h2",
  dark = false,
  className,
}: {
  id: string;
  title: string;
  text?: string;
  as?: "h1" | "h2";
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      <Tag id={id} className={cn("text-3xl font-bold tracking-tight text-balance sm:text-4xl", dark ? "text-white" : "text-[#0B1B3F]")}>
        {title}
      </Tag>
      <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-12 bg-[#1D4ED8]" />
      {text && <p className={cn("mt-4 text-lg", dark ? "text-white/80" : "text-[#475569]")}>{text}</p>}
    </div>
  );
}
