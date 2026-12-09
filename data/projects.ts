/**
 * Our Work — the ONE place to add and edit projects.
 *
 * Rules:
 * - Only projects with `show: true` appear (home shows the first 3, /work shows all).
 * - Do not invent descriptions, features, results or links.
 * - Any text that starts with "TODO" is NOT shown on the site. Replace it with real text.
 * - `features`: up to 6 short points (2-4 words each). Empty list = no bullet list.
 * - `poster` is required (shown before the video plays, and for image-only projects).
 * - `fit`: "cover" fills the frame (good for dashboards); "contain" shows the whole picture.
 */
export type Project = {
  /** Used for keys and links; keep it short, lowercase, with dashes. */
  id: string;
  name: string;
  /** Short label, e.g. "Education", "Campus services", "Health". Also used by the /work filter. */
  category: string;
  /** 1-3 plain sentences. */
  description: string;
  /** What Framson did, e.g. "Design and build". Optional. */
  role?: string;
  /** Up to 6 short points. */
  features: string[];
  /** Small tags shown as chips, e.g. "Admin dashboard", "Mobile app". */
  chips?: string[];
  /** Extra keywords (tech, topics). Shown as chips with `chips`. */
  tags?: string[];
  poster: string;
  video?: string;
  /** Public link to a live demo. Optional. */
  demo?: string;
  fit?: "cover" | "contain";
  show: boolean;
};

export const projects: Project[] = [
  {
    id: "campus-express",
    name: "Campus Express",
    category: "Campus services",
    description: "TODO: one to three sentences about what Campus Express does.",
    role: "TODO: what Framson did, e.g. Design and build",
    features: ["TODO: feature", "TODO: feature", "TODO: feature"],
    chips: ["TODO: e.g. Website", "TODO: e.g. Admin dashboard"],
    poster: "/projects/campus-express.jpg",
    video: "/projects/campus-express.mp4",
    show: true,
  },
  {
    id: "htu-attachment",
    name: "HTU Attachment",
    category: "Education",
    description: "TODO: one to three sentences about what this system does.",
    role: "TODO: what Framson did",
    features: ["TODO: feature", "TODO: feature", "TODO: feature"],
    chips: ["TODO: e.g. Admin dashboard"],
    poster: "/projects/htu-attachment.jpg",
    video: "/projects/htu-attachment.mp4",
    show: true,
  },
  {
    id: "salusmate",
    name: "SalusMate",
    category: "Health",
    description: "TODO: one to three sentences about what SalusMate does.",
    role: "TODO: what Framson did",
    features: ["TODO: feature", "TODO: feature", "TODO: feature"],
    chips: ["TODO: e.g. Mobile app"],
    poster: "/projects/salusmate.jpg",
    fit: "contain",
    show: true,
  },
];

/** True when a text is real (not empty and not a TODO placeholder). */
export const isFilled = (s: string | undefined): s is string => !!s && s.trim() !== "" && !/^todo\b/i.test(s.trim());

/** Only the projects marked show: true, in the order above. */
export const visibleProjects = projects.filter((p) => p.show);
