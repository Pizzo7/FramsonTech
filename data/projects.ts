/**
 * Selected Projects — the ONE place to add and edit projects.
 *
 * Rules:
 * - Only projects with `show: true` appear (home shows the first 4, /work shows all).
 *   With none, the section and the "Work" link in the header are hidden.
 * - Do not invent descriptions, numbers, features or links.
 * - Text that starts with "TODO" is never shown. A missing description hides that line.
 * - `poster` is required (shown before a video plays, and for image-only projects).
 * - `tags` is kept for your own notes and is NOT shown anywhere on the site.
 * - Thumbnails are 16:9. `thumbFit`/`thumbPosition` control cropping on the cards:
 *   "cover" fills the frame (default), "contain" shows the whole picture on navy.
 *   `thumbPosition` is a CSS object-position, e.g. "left top" keeps a sidebar and header visible.
 * - Videos and posters in public/projects/ are cached by browsers for a year and
 *   never checked again (see headers() in next.config.ts). To CHANGE one, save it
 *   under a NEW name (e.g. xpeng-ghana-v2.mp4) and update `poster`/`video` here.
 *   Overwriting a file with the same name means visitors keep the old one.
 */
export type Project = {
  /** Used for keys; short, lowercase, with dashes. */
  id: string;
  name: string;
  /** Optional short label, used by the /work filter (shown only with 2+ categories). */
  category?: string;
  description?: string;
  /** What Framson did. Shown in the popup; hidden while it is "TODO". */
  role?: string;
  poster: string;
  video?: string;
  /** Public link to a live demo. Optional; shows the globe button. */
  demo?: string;
  /** Not rendered. */
  tags?: string[];
  thumbFit?: "cover" | "contain";
  thumbPosition?: string;
  show: boolean;
};

export const projects: Project[] = [
  {
    id: "campus-express",
    name: "Campus Express",
    category: "Logistics",
    description: "Multi-tenant logistics and white-label SaaS platform for businesses.",
    role: "TODO: what Framson did",
    poster: "/projects/campus-express.jpg",
    video: "/projects/campus-express.mp4",
    thumbFit: "cover",
    thumbPosition: "left top",
    show: true,
  },
  {
    id: "htu-attachment",
    name: "HTU Attachment",
    category: "Education",
    description:
      "Industrial attachment management for Ho Technical University, with portals for admins, companies, lecturers and students.",
    role: "TODO: what Framson did",
    poster: "/projects/htu-attachment.jpg",
    video: "/projects/htu-attachment.mp4",
    thumbFit: "cover",
    thumbPosition: "left top",
    show: true,
  },
  {
    id: "salusmate",
    name: "SalusMate",
    category: "Health",
    description: "Cross-platform telehealth and healthcare management app.",
    role: "TODO: what Framson did",
    poster: "/projects/salusmate-poster.jpg",
    video: "/projects/salusmate_thumbnail.mp4",
    show: true,
  },
  {
    id: "xpeng-ghana",
    name: "XPENG Ghana",
    // TODO: add a one-line description and (optionally) a category and demo link.
    role: "TODO: what Framson did",
    poster: "/projects/xpeng-ghana.jpg",
    video: "/projects/xpeng-ghana.mp4",
    show: true,
  },
];

/** True when a text is real (not empty and not a TODO placeholder). */
export const isFilled = (s: string | undefined): s is string => !!s && s.trim() !== "" && !/^todo\b/i.test(s.trim());

/** Only the projects marked show: true, in the order above. */
export const visibleProjects = projects.filter((p) => p.show);
