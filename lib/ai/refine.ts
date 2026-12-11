import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import * as z from "zod";
import { CvSchema, LIMITS, cvToPlainText, emptyCv, getAtPath, type Cv, type Suggestion } from "@/lib/cv/schema";

/**
 * AI step of the CV builder. Runs on the server only; the API key never reaches the browser.
 *
 * Rules (from the owner): rewrite wording only. Never add jobs, dates,
 * qualifications, skills or numbers that are not in the original.
 * If something is unclear, keep it and flag it.
 *
 * The AI's answer is checked again in code (see `checkSuggestions`), so a
 * suggestion that adds a number is dropped even if the model ignores the rules.
 *
 * Without ANTHROPIC_API_KEY the builder still works in "basic" mode:
 * a simple parser + tidy-up (capital letters, spacing, full stops). The UI says so.
 */

export type RefineResult = {
  /** "failed": the AI did not work, so this is the person's own CV with no suggestions. */
  mode: "ai" | "basic" | "failed";
  cv: Cv;
  suggestions: Suggestion[];
  /** Plain-English notes for the user, e.g. "We could not tell which job this line belongs to." */
  flags: string[];
};

const MODEL = "claude-opus-5-5";

/* ------------------------------------------------------------------ */
/* Schema the model fills in (no length limits here: those are applied  */
/* afterwards with CvSchema, which trims and validates).               */
/* ------------------------------------------------------------------ */
const AiCv = z.object({
  personal: z.object({
    fullName: z.string(),
    title: z.string(),
    email: z.string(),
    phone: z.string(),
    location: z.string(),
    links: z.array(z.string()),
  }),
  summary: z.string(),
  experience: z.array(
    z.object({
      role: z.string(),
      organisation: z.string(),
      location: z.string(),
      start: z.string(),
      end: z.string(),
      bullets: z.array(z.string()),
    }),
  ),
  education: z.array(
    z.object({ qualification: z.string(), institution: z.string(), start: z.string(), end: z.string(), details: z.string() }),
  ),
  skills: z.array(z.string()),
  certifications: z.array(z.object({ name: z.string(), issuer: z.string(), year: z.string() })),
  projects: z.array(z.object({ name: z.string(), description: z.string(), link: z.string() })),
  referees: z.array(z.object({ name: z.string(), role: z.string(), contact: z.string() })),
});

const AiOutput = z.object({
  cv: AiCv,
  suggestions: z.array(
    z.object({
      path: z.string(),
      improved: z.string(),
      note: z.string().nullable(),
    }),
  ),
  flags: z.array(z.string()),
});

const RULES = `You help people in Ghana tidy up their CV. You are careful and honest.

STRICT RULES
1. Rewrite wording only: clearer, more professional, correct spelling and grammar, British English.
2. NEVER add anything that is not in the original: no new jobs, employers, dates, qualifications, skills, tools, certifications, numbers, percentages, money amounts or results.
3. Keep every fact. Do not remove facts. Do not merge two jobs.
4. If something is unclear (e.g. a date you cannot read, a line you cannot place), keep it as written and add a short plain-English note to "flags".
5. Never ask for or add a photo, date of birth, ID number, marital status or religion. If the original has them, leave them out of "cv" and add a flag saying you left them out.
6. Never claim the CV will get the person a job.

OUTPUT
- "cv": the CV in the given structure, using the person's ORIGINAL wording (only fix obvious line-break or spacing problems). Empty string or empty list when something is missing.
- "suggestions": one item per line you can improve. "path" points at a text field in "cv", for example "summary", "experience.0.bullets.1", "experience.0.role", "education.0.details", "projects.1.description". "improved" is your rewrite of that one field. "note" is a short reason or null. Do not suggest changes to names, email addresses, phone numbers, links or dates.
- "flags": short plain-English notes for the person (may be empty).`;

/* ------------------------------------------------------------------ */
/* Safety checks                                                        */
/* ------------------------------------------------------------------ */

/** All numbers in a text ("2019", "3", "20%", "1,200" -> "1200"). */
function numbers(text: string) {
  return new Set((text.match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[,.]+$/, "").replace(/,/g, "")));
}

/** Words that must never appear in an improved line unless they were already in the original. */
const RISKY = /\b(guarantee[ds]?|award[- ]winning|top \d+|best in|world[- ]class)\b/i;

/** Keep only suggestions that point at a real field, change something, and add no numbers or claims. */
export function checkSuggestions(cv: Cv, raw: { path: string; improved: string; note: string | null }[]) {
  const out: Suggestion[] = [];
  const dropped: string[] = [];
  const seen = new Set<string>();
  for (const s of raw) {
    if (seen.has(s.path) || out.length >= 80) continue;
    if (/^personal\.|\.(start|end|year|link|contact)$|^skills\./.test(s.path)) continue; // facts, not wording
    const original = getAtPath(cv, s.path);
    if (original === undefined || !original.trim()) continue;
    const improved = s.improved.trim().replace(/\s+/g, " ").slice(0, LIMITS.line * 2);
    if (!improved || improved === original.trim()) continue;
    const before = numbers(original);
    const added = [...numbers(improved)].filter((n) => !before.has(n));
    if (added.length || (RISKY.test(improved) && !RISKY.test(original))) {
      dropped.push(s.path);
      continue;
    }
    seen.add(s.path);
    out.push({ path: s.path, original, improved, note: s.note?.slice(0, 300) ?? null });
  }
  return { suggestions: out, dropped };
}

/** Clear CV fields that contain numbers not found in the source text (the model must not invent them). */
function removeInventedNumbers(cv: Cv, source: string, flags: string[]) {
  const allowed = numbers(source);
  const walk = (node: unknown, path: string): unknown => {
    if (typeof node === "string") {
      const extra = [...numbers(node)].filter((n) => !allowed.has(n));
      if (extra.length) {
        flags.push(`We left out "${node.slice(0, 60)}" because it was not in your original CV. Please check it.`);
        return "";
      }
      return node;
    }
    if (Array.isArray(node)) return node.map((v, i) => walk(v, `${path}.${i}`));
    if (node && typeof node === "object") {
      return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(v, path ? `${path}.${k}` : k)]));
    }
    return node;
  };
  return walk(cv, "") as Cv;
}

/** Make sure the result fits our limits (trims long text, caps list sizes). */
function fitToSchema(raw: z.infer<typeof AiCv>): Cv {
  const clip = (s: string, n: number) => s.trim().slice(0, n);
  const cv: Cv = {
    personal: {
      fullName: clip(raw.personal.fullName, LIMITS.short),
      title: clip(raw.personal.title, LIMITS.short),
      email: clip(raw.personal.email, LIMITS.short),
      phone: clip(raw.personal.phone, LIMITS.short),
      location: clip(raw.personal.location, LIMITS.short),
      links: raw.personal.links.slice(0, 4).map((l) => clip(l, LIMITS.short)),
    },
    summary: clip(raw.summary, LIMITS.paragraph),
    experience: raw.experience.slice(0, LIMITS.entries).map((e) => ({
      role: clip(e.role, LIMITS.short),
      organisation: clip(e.organisation, LIMITS.short),
      location: clip(e.location, LIMITS.short),
      start: clip(e.start, LIMITS.short),
      end: clip(e.end, LIMITS.short),
      bullets: e.bullets.slice(0, LIMITS.listItems).map((b) => clip(b, LIMITS.line)),
    })),
    education: raw.education.slice(0, LIMITS.entries).map((e) => ({
      qualification: clip(e.qualification, LIMITS.short),
      institution: clip(e.institution, LIMITS.short),
      start: clip(e.start, LIMITS.short),
      end: clip(e.end, LIMITS.short),
      details: clip(e.details, LIMITS.line),
    })),
    skills: raw.skills.slice(0, 40).map((s) => clip(s, LIMITS.short)).filter(Boolean),
    certifications: raw.certifications.slice(0, LIMITS.entries).map((c) => ({
      name: clip(c.name, LIMITS.short),
      issuer: clip(c.issuer, LIMITS.short),
      year: clip(c.year, LIMITS.short),
    })),
    projects: raw.projects.slice(0, LIMITS.entries).map((p) => ({
      name: clip(p.name, LIMITS.short),
      description: clip(p.description, LIMITS.line),
      link: clip(p.link, LIMITS.short),
    })),
    referees: raw.referees.slice(0, 4).map((r) => ({ name: clip(r.name, LIMITS.short), role: clip(r.role, LIMITS.short), contact: clip(r.contact, LIMITS.short) })),
    refereesOnRequest: raw.referees.length === 0,
  };
  return CvSchema.parse(cv);
}

/* ------------------------------------------------------------------ */
/* Main entry                                                           */
/* ------------------------------------------------------------------ */

export function aiConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/**
 * Refine a CV. Pass `text` (from an uploaded file) or `cv` (from the guided form).
 * Throws AiRefusedError if the model declines.
 */
export async function refineCv(input: { text: string } | { cv: Cv }): Promise<RefineResult> {
  if (!aiConfigured()) return basicRefine(input);

  const source = "text" in input ? input.text : cvToPlainText(input.cv);
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  const task =
    "text" in input
      ? "Here is the text of the person's CV, taken from their file. Fill in \"cv\" from it and suggest better wording."
      : "Here is the person's CV, typed into our form. Copy it into \"cv\" unchanged and suggest better wording.";

  const message = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    thinking: { type: "adaptive" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: RULES,
    messages: [
      {
        role: "user",
        content: `${task}\n\n<cv>\n${source.slice(0, LIMITS.aiText)}\n</cv>`,
      },
    ],
    output_format: betaZodOutputFormat(AiOutput),
  });

  if (message.stop_reason === "refusal") throw new AiRefusedError();
  const out = message.parsed_output;
  if (!out) throw new Error("AI returned no usable answer");

  const flags = out.flags.map((f) => f.slice(0, 300)).slice(0, 12);
  // Guided form: keep exactly what the person typed. Upload: use the model's structure, minus invented numbers.
  let cv = "cv" in input ? input.cv : removeInventedNumbers(fitToSchema(out.cv), source, flags);
  cv = CvSchema.parse(cv);
  const { suggestions, dropped } = checkSuggestions(cv, out.suggestions);
  if (dropped.length) flags.push(`We skipped ${dropped.length} suggestion(s) that changed facts or numbers.`);
  return { mode: "ai", cv, suggestions, flags };
}

export class AiRefusedError extends Error {
  constructor() {
    super("The AI declined this request");
  }
}

/* ------------------------------------------------------------------ */
/* Basic mode (no API key): simple parser + tidy-up                     */
/* ------------------------------------------------------------------ */

function tidyLine(s: string) {
  let t = s.trim().replace(/\s+/g, " ").replace(/\bi\b/g, "I").replace(/\s+([,.;:])/g, "$1");
  if (t) t = t[0].toUpperCase() + t.slice(1);
  if (t && t.split(" ").length >= 4 && !/[.!?]$/.test(t)) t += ".";
  return t;
}

const HEADINGS: [keyof Cv | "skip", RegExp][] = [
  ["summary", /^(summary|profile|professional summary|career objective|objective|about me|personal statement)$/i],
  ["experience", /^(experience|work experience|employment( history)?|work history|professional experience)$/i],
  ["education", /^(education|education and training|academic (background|qualifications)|qualifications)$/i],
  ["skills", /^(skills|key skills|core skills|competencies|technical skills)$/i],
  ["certifications", /^(certifications?|certificates?|training|courses)$/i],
  ["projects", /^(projects?)$/i],
  ["referees", /^(referees?|references?)$/i],
  ["skip", /^(hobbies|interests|personal (details|information)|languages)$/i],
];

const BULLET = /^[•\-*–·▪●◦]\s*/;

export function basicParse(text: string): { cv: Cv; flags: string[] } {
  const cv = emptyCv();
  const flags: string[] = [];
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  let section: keyof Cv | "skip" | "top" = "top";

  for (const raw of lines) {
    const head = raw.replace(/[:\s]+$/, "");
    const match = HEADINGS.find(([, re]) => re.test(head));
    if (match) {
      section = match[0];
      continue;
    }
    const line = raw.replace(BULLET, "");
    const email = raw.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
    const phone = raw.match(/(\+?\d[\d\s-]{7,}\d)/);
    const link = raw.match(/\b(https?:\/\/\S+|(?:www\.|linkedin\.com\/)\S+)/i);
    if (email && !cv.personal.email) cv.personal.email = email[0].slice(0, LIMITS.short);
    if (phone && !cv.personal.phone) cv.personal.phone = phone[0].trim().slice(0, LIMITS.short);
    if (link && cv.personal.links.length < 4) cv.personal.links.push(link[0].slice(0, LIMITS.short));
    if (email || phone || link) {
      // A contact line often also holds the town, e.g. "Accra, Ghana · name@mail.com · 024 ...".
      if (section === "top" && !cv.personal.location) {
        const rest = raw
          .split(/[·|•]/)
          .map((x) => x.trim())
          .filter((x) => x && !/@|\d{4,}|https?:|www\./.test(x));
        if (rest.length) cv.personal.location = rest.join(", ").slice(0, LIMITS.short);
      }
      continue;
    }

    switch (section) {
      case "top":
        if (!cv.personal.fullName) cv.personal.fullName = line.slice(0, LIMITS.short);
        else if (!cv.personal.title) cv.personal.title = line.slice(0, LIMITS.short);
        else if (!cv.personal.location && line.length < 60) cv.personal.location = line.slice(0, LIMITS.short);
        else cv.summary = `${cv.summary} ${line}`.trim().slice(0, LIMITS.paragraph);
        break;
      case "summary":
        cv.summary = `${cv.summary} ${line}`.trim().slice(0, LIMITS.paragraph);
        break;
      case "experience": {
        const last = cv.experience[cv.experience.length - 1];
        if (BULLET.test(raw) && last) {
          if (last.bullets.length < LIMITS.listItems) last.bullets.push(line.slice(0, LIMITS.line));
        } else if (cv.experience.length < LIMITS.entries) {
          cv.experience.push({ role: line.slice(0, LIMITS.short), organisation: "", location: "", start: "", end: "", bullets: [] });
        }
        break;
      }
      case "education":
        if (cv.education.length < LIMITS.entries)
          cv.education.push({ qualification: line.slice(0, LIMITS.short), institution: "", start: "", end: "", details: "" });
        break;
      case "skills":
        for (const s of line.split(/[,;|•]/).map((x) => x.trim()).filter(Boolean)) if (cv.skills.length < 40) cv.skills.push(s.slice(0, LIMITS.short));
        break;
      case "certifications":
        if (cv.certifications.length < LIMITS.entries) cv.certifications.push({ name: line.slice(0, LIMITS.short), issuer: "", year: "" });
        break;
      case "projects":
        if (cv.projects.length < LIMITS.entries) cv.projects.push({ name: line.slice(0, LIMITS.short), description: "", link: "" });
        break;
      case "referees":
        if (/available|on request/i.test(line)) break;
        if (cv.referees.length < 4) cv.referees.push({ name: line.slice(0, LIMITS.short), role: "", contact: "" });
        break;
    }
  }
  cv.refereesOnRequest = cv.referees.length === 0;
  flags.push("Basic mode: please check each section. Job titles, employers and dates may need to be put in the right boxes.");
  return { cv: CvSchema.parse(cv), flags };
}

/**
 * When the AI fails or declines: the person's own CV with no suggestions, so
 * they can still edit it themselves. An upload is split into sections by the
 * simple parser; a guided-form CV is returned exactly as typed.
 */
export function originalOnly(input: { text: string } | { cv: Cv }): RefineResult {
  const { cv, flags } = "text" in input ? basicParse(input.text) : { cv: input.cv, flags: [] as string[] };
  return { mode: "failed", cv, suggestions: [], flags };
}

function basicRefine(input: { text: string } | { cv: Cv }): RefineResult {
  const { cv, flags } = "text" in input ? basicParse(input.text) : { cv: input.cv, flags: [] as string[] };
  const raw: { path: string; improved: string; note: string | null }[] = [];
  if (cv.summary) raw.push({ path: "summary", improved: tidyLine(cv.summary), note: null });
  cv.experience.forEach((e, i) => e.bullets.forEach((b, j) => raw.push({ path: `experience.${i}.bullets.${j}`, improved: tidyLine(b), note: null })));
  cv.education.forEach((e, i) => e.details && raw.push({ path: `education.${i}.details`, improved: tidyLine(e.details), note: null }));
  cv.projects.forEach((p, i) => p.description && raw.push({ path: `projects.${i}.description`, improved: tidyLine(p.description), note: null }));
  const { suggestions } = checkSuggestions(cv, raw);
  return { mode: "basic", cv, suggestions, flags };
}
