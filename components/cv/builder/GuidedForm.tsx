"use client";

import { useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { CONSENT_NEEDED } from "@/lib/cv/consent";
import { ConsentBox, type ConsentBoxHandle } from "./ConsentBox";
import { LIMITS, emptyEducation, emptyExperience, type Cv } from "@/lib/cv/schema";

/**
 * Guided form: personal details, summary, education, experience, skills,
 * certifications, projects and referees (optional).
 * No photo, date of birth or ID number — on purpose.
 * Also used to edit any line after the preview.
 */
export function GuidedForm({
  cv,
  onChange,
  onBack,
  backLabel,
  onRefine,
  onPreview,
  busy,
}: {
  cv: Cv;
  onChange: (cv: Cv) => void;
  onBack: () => void;
  backLabel: string;
  onRefine: () => void;
  onPreview: () => void;
  busy: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  // The AI step needs consent (unticked by default). "Skip AI, preview now" does not send anything.
  const [consent, setConsent] = useState(false);
  const [attention, setAttention] = useState(false);
  const consentRef = useRef<ConsentBoxHandle>(null);
  const consentId = useId();
  const set = (patch: Partial<Cv>) => onChange({ ...cv, ...patch });
  const setP = (patch: Partial<Cv["personal"]>) => onChange({ ...cv, personal: { ...cv.personal, ...patch } });

  function go(next: () => void) {
    if (!cv.personal.fullName.trim()) {
      setError("Please add your full name first.");
      document.getElementById("cv-fullName")?.focus();
      return;
    }
    setError(null);
    next();
  }

  function refine() {
    if (!consent) {
      setError(CONSENT_NEEDED);
      setAttention(true);
      consentRef.current?.draw();
      return;
    }
    go(onRefine);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">Your details</h2>
      <p className="mt-2 text-muted">
        Fill in what you have. Leave out anything that does not apply. We never ask for a photo, date of birth or ID number.
      </p>

      <div className="mt-8 space-y-6">
        <Box title="Personal details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="cv-fullName" label="Full name" required value={cv.personal.fullName} onChange={(v) => setP({ fullName: v })} />
            <Field label="Job title (optional)" hint="e.g. Customer Service Officer" value={cv.personal.title} onChange={(v) => setP({ title: v })} />
            <Field label="Email" type="email" autoComplete="email" value={cv.personal.email} onChange={(v) => setP({ email: v })} />
            <Field label="Phone" type="tel" autoComplete="tel" value={cv.personal.phone} onChange={(v) => setP({ phone: v })} />
            <Field label="Town or city" value={cv.personal.location} onChange={(v) => setP({ location: v })} />
            <Field
              label="Link (optional)"
              hint="e.g. LinkedIn"
              value={cv.personal.links[0] ?? ""}
              onChange={(v) => setP({ links: v ? [v, ...cv.personal.links.slice(1)] : cv.personal.links.slice(1) })}
            />
          </div>
        </Box>

        <Box title="Summary">
          <Area label="A few sentences about you" value={cv.summary} max={LIMITS.paragraph} rows={4} onChange={(v) => set({ summary: v })} />
        </Box>

        <Box title="Experience">
          <List
            items={cv.experience}
            addLabel="Add a job"
            onAdd={() => set({ experience: [...cv.experience, emptyExperience()] })}
            onRemove={(i) => set({ experience: cv.experience.filter((_, j) => j !== i) })}
            itemLabel={(e, i) => e.role || `Job ${i + 1}`}
            render={(e, i) => {
              const up = (patch: Partial<typeof e>) => set({ experience: cv.experience.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Job title" value={e.role} onChange={(v) => up({ role: v })} />
                  <Field label="Company or organisation" value={e.organisation} onChange={(v) => up({ organisation: v })} />
                  <Field label="Town or city" value={e.location} onChange={(v) => up({ location: v })} />
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="From" hint="e.g. 2021" value={e.start} onChange={(v) => up({ start: v })} />
                    <Field label="To" hint="e.g. Present" value={e.end} onChange={(v) => up({ end: v })} />
                  </div>
                  <div className="sm:col-span-2">
                    <Area
                      label="What you did (one point per line)"
                      value={e.bullets.join("\n")}
                      rows={4}
                      max={LIMITS.line * 6}
                      onChange={(v) => up({ bullets: v.split("\n").slice(0, LIMITS.listItems) })}
                    />
                  </div>
                </div>
              );
            }}
          />
        </Box>

        <Box title="Education">
          <List
            items={cv.education}
            addLabel="Add education"
            onAdd={() => set({ education: [...cv.education, emptyEducation()] })}
            onRemove={(i) => set({ education: cv.education.filter((_, j) => j !== i) })}
            itemLabel={(e, i) => e.qualification || `Education ${i + 1}`}
            render={(e, i) => {
              const up = (patch: Partial<typeof e>) => set({ education: cv.education.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Qualification" hint="e.g. Diploma in Business Administration" value={e.qualification} onChange={(v) => up({ qualification: v })} />
                  <Field label="School or college" value={e.institution} onChange={(v) => up({ institution: v })} />
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="From" value={e.start} onChange={(v) => up({ start: v })} />
                    <Field label="To" value={e.end} onChange={(v) => up({ end: v })} />
                  </div>
                  <Field label="Details (optional)" value={e.details} max={LIMITS.line} onChange={(v) => up({ details: v })} />
                </div>
              );
            }}
          />
        </Box>

        <Box title="Skills">
          <Area
            label="Skills, separated by commas"
            hint="e.g. Customer service, Cash handling, MS Excel"
            value={cv.skills.join(", ")}
            rows={2}
            max={2000}
            onChange={(v) => set({ skills: v.split(/,\s*/).slice(0, 40) })}
          />
        </Box>

        <Box title="Certifications (optional)">
          <List
            items={cv.certifications}
            addLabel="Add a certification"
            onAdd={() => set({ certifications: [...cv.certifications, { name: "", issuer: "", year: "" }] })}
            onRemove={(i) => set({ certifications: cv.certifications.filter((_, j) => j !== i) })}
            itemLabel={(c, i) => c.name || `Certification ${i + 1}`}
            render={(c, i) => {
              const up = (patch: Partial<typeof c>) => set({ certifications: cv.certifications.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return (
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Name" value={c.name} onChange={(v) => up({ name: v })} />
                  <Field label="Given by" value={c.issuer} onChange={(v) => up({ issuer: v })} />
                  <Field label="Year" value={c.year} onChange={(v) => up({ year: v })} />
                </div>
              );
            }}
          />
        </Box>

        <Box title="Projects (optional)">
          <List
            items={cv.projects}
            addLabel="Add a project"
            onAdd={() => set({ projects: [...cv.projects, { name: "", description: "", link: "" }] })}
            onRemove={(i) => set({ projects: cv.projects.filter((_, j) => j !== i) })}
            itemLabel={(p, i) => p.name || `Project ${i + 1}`}
            render={(p, i) => {
              const up = (patch: Partial<typeof p>) => set({ projects: cv.projects.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Project name" value={p.name} onChange={(v) => up({ name: v })} />
                  <Field label="Link (optional)" value={p.link} onChange={(v) => up({ link: v })} />
                  <div className="sm:col-span-2">
                    <Area label="What it was" value={p.description} rows={2} max={LIMITS.line} onChange={(v) => up({ description: v })} />
                  </div>
                </div>
              );
            }}
          />
        </Box>

        <Box title="Referees (optional)">
          <label className="flex cursor-pointer items-center gap-3 text-sm text-navy">
            <input
              type="checkbox"
              checked={cv.refereesOnRequest}
              onChange={(e) => set({ refereesOnRequest: e.target.checked })}
              className="h-5 w-5 accent-[#1D4ED8]"
            />
            Show &ldquo;Available on request&rdquo; when no referees are listed
          </label>
          <div className="mt-4">
            <List
              items={cv.referees}
              max={4}
              addLabel="Add a referee"
              onAdd={() => set({ referees: [...cv.referees, { name: "", role: "", contact: "" }] })}
              onRemove={(i) => set({ referees: cv.referees.filter((_, j) => j !== i) })}
              itemLabel={(r, i) => r.name || `Referee ${i + 1}`}
              render={(r, i) => {
                const up = (patch: Partial<typeof r>) => set({ referees: cv.referees.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                return (
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Name" value={r.name} onChange={(v) => up({ name: v })} />
                    <Field label="Job title" value={r.role} onChange={(v) => up({ role: v })} />
                    <Field label="Phone or email" value={r.contact} onChange={(v) => up({ contact: v })} />
                  </div>
                );
              }}
            />
          </div>
        </Box>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-btn border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
          {error}
        </p>
      )}

      <ConsentBox
        ref={consentRef}
        id={consentId}
        checked={consent}
        attention={attention}
        className="mt-8"
        onChange={(v) => {
          setConsent(v);
          if (v) {
            setAttention(false);
            if (error === CONSENT_NEEDED) setError(null);
          }
        }}
      />

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={onBack} className={buttonClass("secondary")}>
          <Icon name="arrow" className="h-4 w-4 rotate-180" />
          {backLabel}
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={() => go(onPreview)} disabled={busy} className={buttonClass("secondary")}>
            Skip AI, preview now
          </button>
          <button
            type="button"
            onClick={refine}
            disabled={busy}
            aria-disabled={!consent}
            className={buttonClass("primary", "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:translate-y-0 aria-disabled:hover:bg-brand")}
          >
            {busy ? "Improving your wording…" : "Next: AI refine"}
            {!busy && <Icon name="arrow" className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 rounded-card border border-line bg-white p-5 sm:p-6">
      <legend className="px-1 text-lg font-bold text-navy">{title}</legend>
      {children}
    </fieldset>
  );
}

const inputCls =
  "mt-1.5 block w-full min-w-0 rounded-btn border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base text-navy placeholder:text-placeholder focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand";

function Field({
  id,
  label,
  hint,
  value,
  onChange,
  required,
  type = "text",
  autoComplete,
  max = LIMITS.short,
}: {
  id?: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  max?: number;
}) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className="min-w-0">
      <label htmlFor={fid} className="text-sm font-semibold text-navy">
        {label}
        {required && <span className="text-[#B91C1C]"> *</span>}
      </label>
      <input
        id={fid}
        type={type}
        value={value}
        required={required}
        autoComplete={autoComplete ?? "off"}
        maxLength={max}
        placeholder={hint}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    </div>
  );
}

function Area({
  label,
  hint,
  value,
  onChange,
  rows,
  max,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  rows: number;
  max: number;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-navy">
        {label}
      </label>
      <textarea id={id} value={value} rows={rows} maxLength={max} placeholder={hint} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    </div>
  );
}

function List<T>({
  items,
  render,
  onAdd,
  onRemove,
  addLabel,
  itemLabel,
  max = LIMITS.entries,
}: {
  items: T[];
  render: (item: T, i: number) => React.ReactNode;
  onAdd: () => void;
  onRemove: (i: number) => void;
  addLabel: string;
  itemLabel: (item: T, i: number) => string;
  max?: number;
}) {
  return (
    <div className="space-y-4">
      {items.map((item, i) => (
        <div key={i} className="rounded-btn border border-line bg-[#F8FAFC] p-4">
          {render(item, i)}
          <button
            type="button"
            onClick={() => onRemove(i)}
            className="mt-3 min-h-11 cursor-pointer text-sm font-semibold text-[#B91C1C] underline-offset-4 hover:underline"
          >
            Remove {itemLabel(item, i)}
          </button>
        </div>
      ))}
      {items.length < max && (
        <button type="button" onClick={onAdd} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-brand underline-offset-4 hover:underline">
          <span aria-hidden="true" className="text-lg leading-none">+</span>
          {addLabel}
        </button>
      )}
    </div>
  );
}
