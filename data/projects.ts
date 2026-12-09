/**
 * Selected Projects — the ONE place to add real projects.
 *
 * Rules:
 * - Add only real, finished projects with the owner's permission to show them.
 * - Do not invent descriptions, results, numbers or links.
 * - Set `show: true` to display a project. With no `show: true` items, the
 *   "Selected Projects" section on the home page hides itself and /work shows
 *   "Case studies coming soon".
 *
 * Example (copy, fill in, set show to true):
 * {
 *   name: "Project name",
 *   summary: "One or two plain sentences about what it does.",
 *   role: "What Framson did, e.g. Design and build",
 *   image: "/projects/project-name.jpg", // or null
 *   link: "https://example.com",          // optional
 *   show: false,
 * },
 */
export type Project = {
  name: string;
  summary: string;
  role: string;
  image: string | null;
  link?: string;
  show: boolean;
};

export const projects: Project[] = [];

/** Only the projects marked show: true. */
export const visibleProjects = projects.filter((p) => p.show);
