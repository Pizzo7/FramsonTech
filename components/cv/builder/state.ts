"use client";

import { CvSchema, TemplateIdSchema, SuggestionSchema, type Cv, type Suggestion, type TemplateId } from "@/lib/cv/schema";
import * as z from "zod";

/** The builder's steps. "form" is the guided form, shown as part of step 1 (Upload). */
export type Step = "upload" | "form" | "refine" | "preview";

export type Decision = { status: "pending" | "accepted" | "rejected" | "edited"; value: string };

export type Draft = {
  step: Step;
  cv: Cv | null;
  /** The CV as it was before AI suggestions were applied. */
  baseCv: Cv | null;
  suggestions: Suggestion[];
  decisions: Record<string, Decision>;
  mode: "ai" | "basic" | null;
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
  mode: z.enum(["ai", "basic"]).nullable(),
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
    return parsed.success ? parsed.data : emptyDraft();
  } catch {
    return emptyDraft();
  }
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
