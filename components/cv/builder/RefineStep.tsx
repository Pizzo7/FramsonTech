"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { getAtPath, setAtPath, type Cv } from "@/lib/cv/schema";

/* ------------------------------------------------------------------ */
/* The CV as readable blocks. Only the wording fields are editable    */
/* here (summary, bullets, education details, project descriptions);  */
/* names, dates and skills are changed with "Edit any line" later.    */
/* ------------------------------------------------------------------ */

type Block = { id: string; title?: string; meta?: string; paths: string[]; bullets: boolean };
type Section = { title: string; blocks: Block[] };

const join = (...parts: string[]) => parts.map((p) => p.trim()).filter(Boolean).join(" · ");
const dates = (a: string, b: string) => [a, b].map((x) => x.trim()).filter(Boolean).join(" – ");

function outline(cv: Cv): Section[] {
  const out: Section[] = [];
  if (cv.summary.trim()) out.push({ title: "Summary", blocks: [{ id: "summary", paths: ["summary"], bullets: false }] });

  const jobs = cv.experience
    .map((e, i) => ({
      id: `experience.${i}`,
      title: [e.role, e.organisation].filter((x) => x.trim()).join(", "),
      meta: join(e.location, dates(e.start, e.end)),
      paths: e.bullets.map((b, j) => (b.trim() ? `experience.${i}.bullets.${j}` : "")).filter(Boolean),
      bullets: true,
    }))
    .filter((b) => b.title || b.paths.length);
  if (jobs.length) out.push({ title: "Experience", blocks: jobs });

  const edu = cv.education
    .map((e, i) => ({
      id: `education.${i}`,
      title: e.qualification,
      meta: join(e.institution, dates(e.start, e.end)),
      paths: e.details.trim() ? [`education.${i}.details`] : [],
      bullets: false,
    }))
    .filter((b) => b.title || b.paths.length);
  if (edu.length) out.push({ title: "Education", blocks: edu });

  const projects = cv.projects
    .map((p, i) => ({ id: `projects.${i}`, title: p.name, meta: p.link, paths: p.description.trim() ? [`projects.${i}.description`] : [], bullets: false }))
    .filter((b) => b.title || b.paths.length);
  if (projects.length) out.push({ title: "Projects", blocks: projects });

  return out;
}

/** Marks the words in `next` that are not in `prev` (a simple word-level LCS). */
function diffWords(prev: string, next: string): { text: string; changed: boolean }[] {
  const a = prev.split(/(\s+)/);
  const b = next.split(/(\s+)/);
  const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) dp[i][j] = norm(a[i]) === norm(b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: { text: string; changed: boolean }[] = [];
  let i = 0;
  let j = 0;
  while (j < m) {
    if (i < n && norm(a[i]) === norm(b[j])) {
      out.push({ text: b[j], changed: false });
      i++;
      j++;
    } else if (i < n && dp[i + 1][j] >= dp[i][j + 1]) i++;
    else {
      out.push({ text: b[j], changed: /\S/.test(b[j]) && norm(b[j]) !== "" });
      j++;
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */

/**
 * Step 2. "Your improved CV": the whole improved CV as readable text, every
 * wording line editable in place (tap, type, it saves when you leave the box).
 * One decision: "Accept and continue". Compare with the original, Undo the last
 * AI change, or Restore the original.
 */
export function RefineStep({
  cv,
  original,
  mode,
  flags,
  onChange,
  canUndo,
  onUndo,
  onRestore,
  onBack,
  onNext,
}: {
  cv: Cv;
  original: Cv;
  mode: "ai" | "basic" | "failed" | null;
  flags: string[];
  onChange: (cv: Cv) => void;
  canUndo: boolean;
  onUndo: () => void;
  onRestore: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [compare, setCompare] = useState(false);
  /** Phones: which text the compare view shows. */
  const [mobileView, setMobileView] = useState<"improved" | "original">("improved");
  const [confirmRestore, setConfirmRestore] = useState(false);
  const sections = outline(cv);
  const p = cv.personal;
  const skills = cv.skills.map((s) => s.trim()).filter(Boolean);
  const changedFromOriginal = JSON.stringify(cv) !== JSON.stringify(original);

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">Your improved CV</h2>
      <p className="mt-2 text-muted">Check it, change anything you like, then continue.</p>

      {mode === "failed" && (
        <p role="note" className="mt-5 rounded-btn border border-[#E2E8F0] bg-[#F4F8FF] px-4 py-3 text-sm text-navy">
          We could not improve it automatically. You can edit it yourself or try again.
        </p>
      )}
      {mode === "basic" && (
        <p role="note" className="mt-5 rounded-btn border border-[#E2E8F0] bg-[#F4F8FF] px-4 py-3 text-sm text-navy">
          The AI is not switched on yet, so this is a basic tidy-up only (capital letters, spacing and full stops).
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

      {/* Tools: compare, undo, restore */}
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        {mode !== "failed" && (
          <button
            type="button"
            role="switch"
            aria-checked={compare}
            onClick={() => setCompare((c) => !c)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-btn text-sm font-semibold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <span className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200", compare ? "bg-[#1D4ED8]" : "bg-[#475569]/40")} aria-hidden="true">
              <span className={cn("absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 motion-reduce:transition-none", compare && "translate-x-4")} />
            </span>
            Compare with my original
          </button>
        )}
        {canUndo && (
          <button type="button" onClick={onUndo} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-btn text-sm font-semibold text-[#1D4ED8] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
            <Icon name="arrow" className="h-4 w-4 rotate-180" />
            Undo last AI change
          </button>
        )}
        {changedFromOriginal && !confirmRestore && (
          <button type="button" onClick={() => setConfirmRestore(true)} className="inline-flex min-h-11 cursor-pointer items-center rounded-btn text-sm font-semibold text-[#475569] underline-offset-4 hover:text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]">
            Restore my original
          </button>
        )}
      </div>

      {confirmRestore && (
        <div role="alertdialog" aria-labelledby="restore-q" className="mt-3 rounded-btn border border-line bg-[#F4F8FF] p-4">
          <p id="restore-q" className="text-sm font-semibold text-navy">
            Go back to your original wording? Your changes on this page will be lost.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => {
                onRestore();
                setConfirmRestore(false);
              }}
              className={buttonClass("primary", "min-h-11 px-4 py-2 text-sm")}
            >
              Yes, restore my original
            </button>
            <button type="button" onClick={() => setConfirmRestore(false)} className={buttonClass("secondary", "min-h-11 px-4 py-2 text-sm")}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Phones: compare switches between the two texts */}
      {compare && (
        <div role="group" aria-label="Show" className="mt-4 grid grid-cols-2 rounded-btn border border-line bg-[#F4F8FF] p-1 md:hidden">
          {(["improved", "original"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={mobileView === v}
              onClick={() => setMobileView(v)}
              className={cn(
                "min-h-11 cursor-pointer rounded-[10px] text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8]",
                mobileView === v ? "bg-white text-navy shadow-sm" : "text-[#475569]",
              )}
            >
              {v === "improved" ? "Improved" : "My original"}
            </button>
          ))}
        </div>
      )}

      {/* The CV */}
      <article aria-label="Your improved CV" className="mt-5 rounded-card border border-line bg-white p-4 sm:p-6">
        <header className="border-b border-line pb-4">
          <p className="text-xl font-bold text-navy">{p.fullName || "Your name"}</p>
          {p.title && <p className="mt-0.5 font-medium text-[#1D4ED8]">{p.title}</p>}
          {join(p.location, p.email, p.phone, ...p.links) && <p className="mt-1 text-sm break-words text-[#475569]">{join(p.location, p.email, p.phone, ...p.links)}</p>}
        </header>

        {compare && (
          <div className="mt-4 hidden grid-cols-2 gap-6 md:grid" aria-hidden="true">
            <p className="text-xs font-bold tracking-wide text-[#475569] uppercase">My original</p>
            <p className="text-xs font-bold tracking-wide text-[#1D4ED8] uppercase">Improved</p>
          </div>
        )}

        {sections.map((s) => (
          <section key={s.title} className="mt-5">
            <h3 className="border-b border-line pb-1 text-xs font-bold tracking-[0.12em] text-[#1D4ED8] uppercase">{s.title}</h3>
            {s.blocks.map((b) => (
              <div key={b.id} className="mt-3">
                {b.title && <p className="font-bold text-navy">{b.title}</p>}
                {b.meta && <p className="text-sm text-[#475569]">{b.meta}</p>}
                <ul className={cn("mt-1 space-y-1", b.bullets && "list-none")}>
                  {b.paths.map((path) => {
                    const now = getAtPath(cv, path) ?? "";
                    const before = getAtPath(original, path) ?? "";
                    const label = `${b.title || s.title}${b.bullets ? `, point ${b.paths.indexOf(path) + 1}` : ""}`;
                    return (
                      <li key={path} className={cn("flex gap-2", compare && "md:grid md:grid-cols-2 md:gap-6")}>
                        {compare && (
                          <p className={cn("hidden min-w-0 border border-transparent py-1.5 text-[#475569] md:block", b.bullets && "pl-4 -indent-4")}>
                            {b.bullets && <span aria-hidden="true">• </span>}
                            {before}
                          </p>
                        )}
                        <div className={cn("flex min-w-0 flex-1 gap-2", compare && mobileView === "original" && "max-md:hidden")}>
                          {b.bullets && (
                            <span aria-hidden="true" className="pt-2 text-navy">
                              •
                            </span>
                          )}
                          <EditableText
                            value={now}
                            label={`Edit ${label}`}
                            highlight={compare ? diffWords(before, now) : null}
                            onSave={(v) => onChange(setAtPath(cv, path, v))}
                          />
                        </div>
                        {compare && mobileView === "original" && (
                          <p className={cn("min-w-0 border border-transparent px-2 py-1.5 text-[#475569] md:hidden", b.bullets && "pl-4 -indent-4")}>
                            {b.bullets && <span aria-hidden="true">• </span>}
                            {before}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        ))}

        {skills.length > 0 && (
          <section className="mt-5">
            <h3 className="border-b border-line pb-1 text-xs font-bold tracking-[0.12em] text-[#1D4ED8] uppercase">Skills</h3>
            <p className="mt-2 text-navy">{skills.join(" · ")}</p>
          </section>
        )}
      </article>
      <p className="mt-3 text-sm text-muted">Tap any line to edit it. Names, dates and skills can be changed after the preview.</p>

      {/* Phones: Back sits above; the main button sticks to the bottom of the screen. */}
      <div className="mt-8 sm:hidden">
        <button type="button" onClick={onBack} className={buttonClass("secondary", "w-full")}>
          <Icon name="arrow" className="h-4 w-4 rotate-180" />
          Back
        </button>
      </div>
      <div
        data-sticky-cta
        className="sticky bottom-0 z-10 -mx-5 mt-3 border-t border-line bg-white px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] sm:static sm:mx-0 sm:mt-8 sm:flex sm:items-center sm:justify-between sm:px-0 sm:pt-6 sm:pb-0"
      >
        <span className="hidden sm:block">
          <button type="button" onClick={onBack} className={buttonClass("secondary")}>
            <Icon name="arrow" className="h-4 w-4 rotate-180" />
            Back
          </button>
        </span>
        <button type="button" onClick={onNext} className={buttonClass("primary", "h-12 w-full sm:w-auto")}>
          Accept and continue
          <Icon name="arrow" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * A line of CV text that turns into a growing text box when tapped.
 * Saves as you type and closes when the box loses focus (empty text puts the
 * last saved text back). Escape puts the text from before editing back.
 */
function EditableText({
  value,
  label,
  highlight,
  onSave,
}: {
  value: string;
  label: string;
  highlight: { text: string; changed: boolean }[] | null;
  onSave: (v: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value);
  const box = useRef<HTMLTextAreaElement>(null);
  /** The text when editing started, for Escape. */
  const startValue = useRef(value);

  const grow = () => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };
  useLayoutEffect(() => {
    if (editing) grow();
  }, [editing, text]);
  useEffect(() => {
    if (editing) box.current?.focus();
  }, [editing]);

  if (editing) {
    return (
      <textarea
        ref={box}
        aria-label={label}
        value={text}
        maxLength={1200}
        rows={1}
        onChange={(e) => {
          // Saved as you type, so nothing is lost even if the box never loses focus.
          setText(e.target.value);
          if (e.target.value.trim()) onSave(e.target.value.trim());
        }}
        onBlur={() => {
          // Leaving the box empty puts the last saved text back.
          if (!text.trim()) setText(value);
          setEditing(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onSave(startValue.current);
            setEditing(false);
          }
        }}
        className="block w-full min-w-0 resize-none overflow-hidden rounded-[8px] border border-[#1D4ED8] bg-white px-2 py-1.5 text-base leading-relaxed text-navy outline-none focus:ring-[3px] focus:ring-[#1D4ED8]/15"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setText(value);
        startValue.current = value;
        setEditing(true);
      }}
      className="block w-full min-w-0 cursor-text rounded-[8px] border border-transparent px-2 py-1.5 text-left text-base leading-relaxed break-words text-navy transition-colors hover:border-[#E2E8F0] hover:bg-[#F4F8FF] focus-visible:border-[#1D4ED8] focus-visible:outline-none"
    >
      {highlight
        ? highlight.map((w, i) =>
            w.changed ? (
              <mark key={i} className="rounded-[3px] bg-[#1D4ED8]/15 px-0.5 text-navy">
                {w.text}
              </mark>
            ) : (
              <span key={i}>{w.text}</span>
            ),
          )
        : value}
      <span className="sr-only">
        {label}. Tap to edit.
      </span>
    </button>
  );
}
