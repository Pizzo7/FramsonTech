"use client";

import { CvSchema, TemplateIdSchema, SuggestionSchema, setAtPath, type Cv, type Suggestion, type TemplateId } from "@/lib/cv/schema";
import * as z from "zod";

/** The builder's steps. "form" is the guided form, shown as part of step 1 (Upload). */
export type Step = "upload" | "form" | "refine" | "preview";

/** Only used to read drafts saved by the older line-by-line refine screen. */
export type Decision = { status: "pending" | "accepted" | "rejected" | "edited"; value: string };

export type Draft = {
  step: Step;
  /** The working CV. On the refine step: the improved CV, with the person's own edits. */
  cv: Cv | null;
  /** The person's original CV, before any AI changes (for "Compare" and "Restore my original"). */
  baseCv: Cv | null;
  suggestions: Suggestion[];
  decisions: Record<string, Decision>;
  mode: "ai" | "basic" | "failed" | null;
  flags: string[];
  template: TemplateId;
  fileName: string | null;
};

export const emptyDraft = (): Draft => ({
  step: "upload",
  cv: null,
  baseCv: null,
  suggestions: [],
  decisions: {},
  mode: null,
  flags: [],
  template: "modern",
  fileName: null,
});

const DraftSchema = z.object({
  step: z.enum(["upload", "form", "refine", "preview"]),
  cv: CvSchema.nullable(),
  baseCv: CvSchema.nullable(),
  suggestions: z.array(SuggestionSchema),
  decisions: z.record(
    z.string(),
    z.object({ status: z.enum(["pending", "accepted", "rejected", "edited"]), value: z.string().max(2000) }),
  ),
  mode: z.enum(["ai", "basic", "failed"]).nullable(),
  flags: z.array(z.string().max(400)),
  template: TemplateIdSchema,
  fileName: z.string().max(200).nullable(),
});

/** Saved in this browser only (localStorage). Never sent anywhere on its own. */
const KEY = "framson-cv-draft-v1";

export function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyDraft();
    const parsed = DraftSchema.safeParse(JSON.parse(raw));
    return parsed.success ? migrate(parsed.data) : emptyDraft();
  } catch {
    return emptyDraft();
  }
}

/** The CV with every suggestion applied: the "improved CV" the refine step starts from. */
export function applySuggestions(cv: Cv, suggestions: Suggestion[]): Cv {
  return suggestions.reduce((acc, s) => setAtPath(acc, s.path, s.improved), cv);
}

/**
 * Drafts saved mid-way through the older refine screen kept per-line decisions.
 * Turn them into one improved CV (lines marked "Keep mine" keep the original).
 */
function migrate(d: Draft): Draft {
  if (d.step !== "refine" || !d.baseCv || Object.keys(d.decisions).length === 0) return d;
  let cv = d.baseCv;
  for (const s of d.suggestions) {
    const dec = d.decisions[s.path];
    if (dec?.status === "rejected") continue;
    cv = setAtPath(cv, s.path, dec && dec.status !== "pending" ? dec.value : s.improved);
  }
  return { ...d, cv, decisions: {} };
}

export function saveDraft(d: Draft) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* storage full or blocked: the builder still works, it just won't remember */
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** POST JSON and return the body, or throw an Error with the server's plain-English message. */
export async function postJson<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error?.message ?? "Something went wrong. Please try again.");
  return data as T;
}
