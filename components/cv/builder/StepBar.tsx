import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export const STEP_LABELS = ["Upload", "AI refine", "Preview", "Download"] as const;

/**
 * 1 Upload · 2 AI refine · 3 Preview · 4 Download.
 * Current step: solid blue. Finished steps: light blue with a tick. Later steps: grey.
 * Mobile: a 2 x 2 grid. From 640px: one row.
 */
export function StepBar({ current }: { current: number }) {
  return (
    <ol aria-label="Steps" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {STEP_LABELS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex min-h-11 items-center justify-center gap-1.5 rounded-btn px-3 text-sm font-semibold",
              active && "bg-brand text-white",
              done && "bg-brand-tint text-brand",
              !active && !done && "bg-[#F1F5F9] text-muted",
            )}
          >
            {done ? <Icon name="check" className="h-4 w-4" /> : <span>{n}.</span>}
            {label}
            {done && <span className="sr-only">(done)</span>}
          </li>
        );
      })}
    </ol>
  );
}
