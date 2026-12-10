import { projects } from "@/data/projects";
import { services } from "@/config/services";

/**
 * The stats band on the home page (components/home/StatsBand.tsx).
 *
 * - `value`: a number (counted up on screen) or a short text.
 * - An item whose value is empty, 0 or "SET ME" is hidden (when `hideIfEmpty`).
 * - With fewer than 3 items left, the whole band is hidden.
 * - Only real numbers: no "+" or "over" unless it is written here on purpose.
 */
export type Stat = {
  key: string;
  value: number | string;
  suffix: string;
  label: string;
  hideIfEmpty: boolean;
};

export const stats: Stat[] = [
  {
    key: "projects",
    // Counted from data/projects.ts, so it stays correct when a project is added.
    value: projects.filter((p) => p.show === true).length,
    suffix: "",
    label: "Projects built",
    hideIfEmpty: true,
  },
  {
    key: "services",
    value: services.length,
    suffix: "",
    label: "Services, one team",
    hideIfEmpty: true,
  },
  {
    key: "location",
    value: "Accra",
    suffix: "",
    label: "Based in Ghana",
    hideIfEmpty: true,
  },
  {
    key: "reply",
    value: "SET ME", // e.g. "24h"
    suffix: "",
    label: "Typical reply time",
    hideIfEmpty: true,
  },
];

const isEmpty = (v: number | string) => (typeof v === "number" ? v === 0 : v.trim() === "" || v.trim() === "SET ME");

/** The items to show. */
export const visibleStats = stats.filter((s) => !(s.hideIfEmpty && isEmpty(s.value)));

/** The band only appears with at least 3 items. */
export const showStatsBand = visibleStats.length >= 3;

export const statsBand = {
  headline: "Build. Automate. Grow.",
  subline: "Technology made in Accra, Ghana",
  button: { label: "See our work", href: "/work" },
};
