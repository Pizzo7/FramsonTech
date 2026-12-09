import * as z from "zod";

/**
 * The shape of a CV, shared by the browser and the server.
 * No photo, date of birth or ID number fields — by design.
 * Every text has a length limit so nobody can send huge payloads.
 */

export const LIMITS = {
  /** Max characters of CV text sent to the AI. */
  aiText: 12_000,
  uploadBytes: 5 * 1024 * 1024,
  short: 120,
  line: 400,
  paragraph: 1_200,
  listItems: 20,
  entries: 12,
};

const short = z.string().trim().max(LIMITS.short);
const line = z.string().trim().max(LIMITS.line);
const para = z.string().trim().max(LIMITS.paragraph);

export const PersonalSchema = z.object({
  fullName: short,
  title: short,
  email: short,
  phone: short,
  location: short,
  links: z.array(short).max(4),
});

export const ExperienceSchema = z.object({
  role: short,
  organisation: short,
  location: short,
  start: short,
  end: short,
  bullets: z.array(line).max(LIMITS.listItems),
});

export const EducationSchema = z.object({
  qualification: short,
  institution: short,
  start: short,
  end: short,
  details: line,
});

export const CertificationSchema = z.object({ name: short, issuer: short, year: short });
export const ProjectSchema = z.object({ name: short, description: line, link: short });
export const RefereeSchema = z.object({ name: short, role: short, contact: short });

export const CvSchema = z.object({
  personal: PersonalSchema,
  summary: para,
  experience: z.array(ExperienceSchema).max(LIMITS.entries),
  education: z.array(EducationSchema).max(LIMITS.entries),
  skills: z.array(short).max(40),
  certifications: z.array(CertificationSchema).max(LIMITS.entries),
  projects: z.array(ProjectSchema).max(LIMITS.entries),
  /** Empty list + refereesOnRequest=true shows "Available on request". */
  referees: z.array(RefereeSchema).max(4),
  refereesOnRequest: z.boolean(),
});

export type Cv = z.infer<typeof CvSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;

export const TEMPLATES = [
  { id: "clean", name: "Clean" },
  { id: "modern", name: "Modern" },
  { id: "simple", name: "Simple" },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]["id"];
export const TemplateIdSchema = z.enum(["clean", "modern", "simple"]);

/** One suggested rewrite of a single line. `path` points into the CV, e.g. "experience.0.bullets.1". */
export const SuggestionSchema = z.object({
  path: z.string().max(60),
  original: z.string().max(LIMITS.paragraph),
  improved: z.string().max(LIMITS.paragraph),
  note: z.string().max(300).nullable(),
});
export type Suggestion = z.infer<typeof SuggestionSchema>;

export function emptyCv(): Cv {
  return {
    personal: { fullName: "", title: "", email: "", phone: "", location: "", links: [] },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    certifications: [],
    projects: [],
    referees: [],
    refereesOnRequest: true,
  };
}

export const emptyExperience = (): Experience => ({ role: "", organisation: "", location: "", start: "", end: "", bullets: [""] });
export const emptyEducation = (): Education => ({ qualification: "", institution: "", start: "", end: "", details: "" });

/** Read the string at a path like "experience.0.bullets.1". Returns undefined if the path is not a string. */
export function getAtPath(cv: Cv, path: string): string | undefined {
  let cur: unknown = cv;
  for (const key of path.split(".")) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return typeof cur === "string" ? cur : undefined;
}

/** Return a copy of the CV with the string at `path` replaced. */
export function setAtPath(cv: Cv, path: string, value: string): Cv {
  const copy = structuredClone(cv);
  const keys = path.split(".");
  let cur: Record<string, unknown> = copy as unknown as Record<string, unknown>;
  for (let i = 0; i < keys.length - 1; i++) {
    const next = cur[keys[i]];
    if (next === null || typeof next !== "object") return cv;
    cur = next as Record<string, unknown>;
  }
  const last = keys[keys.length - 1];
  if (typeof cur[last] !== "string") return cv;
  cur[last] = value;
  return copy;
}

/** Plain-text version of a CV (used when the guided form feeds the AI step). */
export function cvToPlainText(cv: Cv) {
  const p = cv.personal;
  const out: string[] = [p.fullName, p.title, [p.location, p.email, p.phone, ...p.links].filter(Boolean).join(" | ")];
  if (cv.summary) out.push("", "SUMMARY", cv.summary);
  if (cv.experience.length) {
    out.push("", "EXPERIENCE");
    for (const e of cv.experience) {
      out.push(`${e.role} — ${e.organisation}${e.location ? `, ${e.location}` : ""} (${e.start} – ${e.end})`);
      e.bullets.filter(Boolean).forEach((b) => out.push(`• ${b}`));
    }
  }
  if (cv.education.length) {
    out.push("", "EDUCATION");
    for (const e of cv.education) out.push(`${e.qualification}, ${e.institution} (${e.start} – ${e.end}) ${e.details}`.trim());
  }
  if (cv.skills.length) out.push("", "SKILLS", cv.skills.join(", "));
  if (cv.certifications.length) out.push("", "CERTIFICATIONS", ...cv.certifications.map((c) => [c.name, c.issuer, c.year].filter(Boolean).join(", ")));
  if (cv.projects.length) out.push("", "PROJECTS", ...cv.projects.map((x) => `${x.name}: ${x.description} ${x.link}`.trim()));
  return out.join("\n").trim();
}

/** A tidy file name like "Ama_Mensah_CV.pdf". */
export function cvFileName(cv: Cv) {
  const base = cv.personal.fullName.trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "");
  return `${base || "My"}_CV.pdf`;
}
