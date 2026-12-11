/**
 * The founders (config/team.ts) — the ONE place for their names, titles, photos and links.
 * Used by the About page ("Meet the founders"), the line on the home page and
 * the Organization data for search engines (app/layout.tsx).
 *
 * - Text set to "" or "SET ME" is hidden (no empty gap is left).
 * - `photo`: a path in public/, or null to show the person's initials on navy.
 *   Photos are cached for a year: to change one, save it under a NEW file name.
 * - `linkedin` / `email`: the icon links only appear when these are set.
 * - Do not add facts, titles, degrees or numbers that the founders have not confirmed.
 */
export type Founder = {
  name: string;
  /** Short name shown on the card. */
  displayName: string;
  title: string;
  /** Optional short focus line under the title, e.g. an industry. "" hides it. */
  tagline: string;
  photo: string | null;
  photoAlt: string;
  /** The description shown on the card. "" or "SET ME" hides it. */
  line: string;
  /** Optional quote in the founder's own words. Leave "" to hide it. Never write one for them. */
  quote: string;
  linkedin: string | null;
  email?: string;
};

export const founders: Founder[] = [
  {
    name: "Dzineli Sampson Wovenu",
    displayName: "Dzineli Sampson Wovenu",
    title: "Co-Founder",
    tagline: "Software Engineer",
    photo: "/founders/sam-v2.jpeg",
    photoAlt: "Dzineli Sampson Wovenu, co-founder of Framson Technologies",
    line: "I design and develop modern web and mobile applications that solve real-world problems, simplify everyday experiences, and drive business growth. I transform ideas into secure, scalable, and reliable digital solutions, thoughtfully built around user needs and business objectives.",
    quote: "",
    linkedin: null,
  },
  {
    name: "Franklin Gemegah",
    displayName: "Franklin Gemegah",
    title: "Co-Founder",
    tagline: "Real Estate & Construction Technology | Estimator",
    photo: "/founders/frank.jpeg",
    photoAlt: "Franklin Gemegah, co-founder of Framson Technologies",
    line: "A real estate and construction technology professional with a background in estimation. Passionate about entrepreneurship, innovation, and continuous learning, with a strong interest in business development and leveraging technology to create practical solutions.",
    quote: "",
    linkedin: null,
  },
];

/** True when a text should be shown: not empty and not a "SET ME" placeholder. */
export const shown = (s: string | null | undefined): s is string => !!s && s.trim() !== "" && s.trim() !== "SET ME";

/** "Dzineli Sampson Wovenu" -> "DW". */
export const initials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  return `${parts[0][0]}${parts.length > 1 ? parts.at(-1)![0] : ""}`.toUpperCase();
};

/** "A and B" / "A, B and C", for sentences. */
export const founderNames = founders.map((f) => f.name).reduce((acc, n, i, all) => (i === 0 ? n : `${acc}${i === all.length - 1 ? " and " : ", "}${n}`), "");
