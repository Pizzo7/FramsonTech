"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { Cv, Suggestion } from "@/lib/cv/schema";
import type { Decision } from "./state";

/** Short label for where a line lives, e.g. "Front Desk Assistant · point 2". */
function where(cv: Cv, path: string) {
  const [section, a, field, b] = path.split(".");
  const i = Number(a);
  if (section === "summary") return "Summary";
  if (section === "experience") {
    const job = cv.experience[i]?.role || `Job ${i + 1}`;
    return field === "bullets" ? `${job} · point ${Number(b) + 1}` : job;
  }
  if (section === "education") return cv.education[i]?.qualification || `Education ${i + 1}`;
  if (section === "projects") return cv.projects[i]?.name || `Project ${i + 1}`;
  return "Line";
}

/**
 * Step 2. "Your CV" and "Improved by AI" side by side (stacked on mobile).
 * The improved lines appear one by one. Each line can be accepted, edited or rejected.
 */
export function RefineStep({
  cv,
  suggestions,
  decisions,
  mode,
  flags,
  onDecide,
  onAcceptAll,
  onBack,
  onNext,
}: {
  cv: Cv;
  suggestions: Suggestion[];
  decisions: Record<string, Decision>;
  mode: "ai" | "basic" | null;
  flags: string[];
  onDecide: (path: string, d: Decision) => void;
  onAcceptAll: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const reduce = useReducedMotion();
  // Lines already decided (e.g. a restored draft) show at once; others appear one by one.
  const [shown, setShown] = useState(() => (reduce ? suggestions.length : 0));
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    if (reduce || shown >= suggestions.length) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 300 : 420);
    return () => clearTimeout(t);
  }, [shown, suggestions.length, reduce]);

  const visible = reduce ? suggestions.length : shown;
  const writing = visible < suggestions.length;
  const pending = suggestions.filter((s) => (decisions[s.path]?.status ?? "pending") === "pending").length;

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">AI improves your wording</h2>
      <p className="mt-2 text-muted">It keeps your facts. You approve every change.</p>

      <ul className="mt-5 flex flex-wrap gap-2 text-sm font-semibold text-[#166534]">
        {["Clearer wording", "Same facts, no invented details", "Spelling checked"].map((t) => (
          <li key={t} className="inline-flex items-center gap-1.5 rounded-btn bg-[#F0FDF4] px-3 py-1.5">
            <Icon name="check" className="h-4 w-4" />
            {t}
          </li>
        ))}
      </ul>

      {mode === "basic" && (
        <p role="note" className="mt-5 rounded-btn border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#92400E]">
          The AI is not switched on yet, so this is a basic tidy-up only (capital letters, spacing and full stops). Please check every
          section in the next step.
        </p>
      )}
      {flags.length > 0 && (
        <div className="mt-4 rounded-btn border border-line bg-white px-4 py-3 text-sm text-navy">
          <p className="font-semibold">Please check:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
            {flags.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>
      )}

      {suggestions.length === 0 ? (
        <p className="mt-6 rounded-card border border-line bg-white p-6 text-muted">
          We did not find any lines to improve. You can still edit any line after the preview.
        </p>
      ) : (
        <>
          {/* Panel titles (desktop) */}
          <div className="mt-6 hidden grid-cols-2 gap-4 md:grid" aria-hidden="true">
            <p className="text-sm font-bold text-navy">Your CV</p>
            <p className="inline-flex w-fit items-center gap-1.5 rounded-btn bg-brand-tint px-2.5 py-1 text-sm font-bold text-brand">Improved by AI</p>
          </div>

          <ol className="mt-3 space-y-4" aria-live="polite" aria-busy={writing}>
            {suggestions.slice(0, visible).map((s) => {
              const d = decisions[s.path] ?? { status: "pending", value: s.improved };
              const isEditing = editing === s.path;
              return (
                <li key={s.path} className="fade-up grid gap-3 rounded-card border border-line bg-white p-4 md:grid-cols-2 md:gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                      <span className="md:hidden">Your CV · </span>
                      {where(cv, s.path)}
                    </p>
                    <p className={cn("mt-1 break-words text-navy", d.status !== "rejected" && d.status !== "pending" && "text-muted line-through decoration-[#94A3B8]")}>
                      {s.original}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-btn border border-[#BFDBFE] bg-[#F8FAFF] p-3">
                    <p className="text-xs font-semibold tracking-wide text-brand uppercase md:sr-only">Improved by AI</p>
                    {isEditing ? (
                      <EditBox
                        initial={d.value}
                        label={`Edit: ${where(cv, s.path)}`}
                        onSave={(v) => {
                          onDecide(s.path, { status: "edited", value: v });
                          setEditing(null);
                        }}
                        onCancel={() => setEditing(null)}
                      />
                    ) : (
                      <p className={cn("break-words font-medium text-navy", d.status === "rejected" && "text-muted line-through decoration-[#94A3B8]")}>{d.value}</p>
                    )}
                    {s.note && !isEditing && <p className="mt-1 text-xs text-muted">{s.note}</p>}
                    {!isEditing && (
                      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`Change for ${where(cv, s.path)}`}>
                        <Choice active={d.status === "accepted" || d.status === "edited"} onClick={() => onDecide(s.path, { status: "accepted", value: d.status === "edited" ? d.value : s.improved })}>
                          <Icon name="check" className="h-4 w-4" />
                          {d.status === "edited" ? "Edited" : "Accept"}
                        </Choice>
                        <Choice active={false} onClick={() => setEditing(s.path)}>
                          Edit
                        </Choice>
                        <Choice active={d.status === "rejected"} onClick={() => onDecide(s.path, { status: "rejected", value: s.improved })}>
                          Keep mine
                        </Choice>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {writing && (
            <p className="mt-4 flex items-center gap-2 text-sm text-muted" role="status">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brand" aria-hidden="true" />
              Writing improvements…
            </p>
          )}
        </>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={onBack} className={buttonClass("secondary")}>
          <Icon name="arrow" className="h-4 w-4 rotate-180" />
          Back
        </button>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {suggestions.length > 0 && pending > 0 && (
            <button type="button" onClick={onAcceptAll} className={buttonClass("secondary")}>
              Accept all ({pending})
            </button>
          )}
          <button type="button" onClick={onNext} className={buttonClass("primary")}>
            Next: Preview
            <Icon name="arrow" className="h-4 w-4" />
          </button>
        </div>
      </div>
      {pending > 0 && suggestions.length > 0 && (
        <p className="mt-3 text-right text-sm text-muted">Lines you do not accept keep your original wording.</p>
      )}
    </div>
  );
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-btn border px-3 text-sm font-semibold transition-colors",
        active ? "border-brand bg-brand text-white" : "border-[#CBD5E1] bg-white text-navy hover:border-brand hover:text-brand",
      )}
    >
      {children}
    </button>
  );
}

function EditBox({ initial, label, onSave, onCancel }: { initial: string; label: string; onSave: (v: string) => void; onCancel: () => void }) {
  const [v, setV] = useState(initial);
  return (
    <div>
      <label className="sr-only" htmlFor="cv-edit-line">
        {label}
      </label>
      <textarea
        id="cv-edit-line"
        autoFocus
        value={v}
        rows={3}
        maxLength={1200}
        onChange={(e) => setV(e.target.value)}
        className="block w-full rounded-btn border border-[#CBD5E1] bg-white px-3 py-2 text-navy focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-brand"
      />
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={() => v.trim() && onSave(v.trim())} className={buttonClass("primary", "min-h-10 px-4 py-2 text-sm")}>
          Save
        </button>
        <button type="button" onClick={onCancel} className={buttonClass("secondary", "min-h-10 px-4 py-2 text-sm")}>
          Cancel
        </button>
      </div>
    </div>
  );
}
