/**
 * Every link in the footer. This is the only place to edit them.
 * A link with `show: false` is left out.
 */
import { visibleProducts } from "@/content/business";
import { visibleProjects } from "@/data/projects";

export type FooterLink = { label: string; href: string; show?: boolean };

/** The two link columns. */
export const footerColumns: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Services",
    links: [
      { label: "Websites & Online Stores", href: "/services#websites" },
      { label: "Web Apps & Custom Software", href: "/services#web-apps" },
      { label: "Mobile Apps", href: "/services#mobile-apps" },
      { label: "Networking & Wi-Fi", href: "/services#networking" },
      { label: "IT Support", href: "/services#it-support" },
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
