import { cn } from "@/lib/cn";

/**
 * Simple browser window drawn around project media: a light top bar with three
 * grey dots and a pill showing the project name (not a fake web address).
 * The content area is 16:9.
 */
export function BrowserFrame({ name, children, className }: { name: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(11,27,63,0.10),0_4px_12px_-6px_rgba(11,27,63,0.12)]", className)}>
      <div className="flex h-7 items-center gap-3 bg-[#F1F5F9] px-3" aria-hidden="true">
        <span className="flex shrink-0 gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" />
          <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" />
          <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" />
        </span>
        <span className="mx-auto max-w-[60%] truncate rounded-full bg-white px-3 py-0.5 text-[10px] leading-4 text-[#64748B]">{name}</span>
        <span className="w-[42px] shrink-0" />
      </div>
      <div className="relative aspect-video w-full bg-[#0B1B3F]">{children}</div>
    </div>
  );
}
