/**
 * Every link in the footer. This is the only place to edit them.
 * A link with `show: false` is left out.
 */
import { visibleProducts } from "@/content/business";
import { visibleProjects } from "@/data/projects";
import { services } from "@/config/services";

export type FooterLink = { label: string; href: string; show?: boolean };

/** The two link columns. */
export const footerColumns: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Services",
    links: [
      // The services, in the same order as config/services.ts.
      ...services.map((s) => ({ label: s.menuLabel ?? s.name, href: s.href })),
      { label: "CV Builder", href: "/cv-builder" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Work", href: "/work", show: visibleProjects.length > 0 },
      // The pricing page only has something to show when a product has a price.
      { label: "Pricing", href: "/pricing", show: visibleProducts.length > 0 },
      { label: "Contact", href: "/contact" },
    ],
  },
];

/** The small links in the bottom row. */
export const footerLegal: FooterLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
];
