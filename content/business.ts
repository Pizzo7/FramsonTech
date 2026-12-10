import { contactInfo } from "@/config/contact";
import { services as serviceList, type ServiceId } from "@/config/services";
/**
 * ONE PLACE FOR ALL BUSINESS TEXT, CONTACTS AND PRICES.
 *
 * Edit this file to change what the website says. Rules:
 * - Leave a value as `null` (or an empty list) if you do not have it yet.
 *   The website hides anything that is null instead of inventing it.
 * - Prices are in Ghana cedis (GHS). A product with `priceGhs: null` is hidden
 *   everywhere on the site and cannot be bought.
 * - The server reads prices from this file. The browser never decides a price.
 */

export type ServiceSlug = ServiceId;
export type IconName =
  | "web"
  | "software"
  | "mobile"
  | "network"
  | "support"
  | "chat"
  | "plan"
  | "build"
  | "lifebuoy";

export const business = {
  name: "Framson Technologies",
  shortName: "Framson",
  tagline: "Build. Automate. Grow.",
  line: "Your Digital Transformation & Technology Partner.",
  siteUrl: "https://www.framsontech.com",
  location: contactInfo.location,

  // Contact details live in config/contact.ts.
  contact: {
    whatsapp: contactInfo.whatsapp,
    phone: contactInfo.phone,
    email: contactInfo.email,
  },

  hours: contactInfo.hours,

  // TODO(owner): add real links, e.g. { label: "LinkedIn", href: "https://..." }
  socials: [] as { label: string; href: string }[],

  // TODO(owner): 3–4 sentences about Framson. Shown on the About page.
  about: null as string | null,
} as const;

export const home = {
  headline: "We Build Software That Moves Your Business Forward.",
  text: "From modern websites to business systems, mobile apps, networking and IT support, we turn your ideas into digital solutions.",
  /** Hero buttons (also used by the "Have a project in mind?" banner). */
  primaryCta: { label: "Let's Build Together", href: "/contact" },
  secondaryCta: { label: "Build your CV", href: "/cv-builder" },
};

/** The five services, from config/services.ts (the one place names are written). */
export const services = serviceList.map((s) => ({
  slug: s.id,
  tabLabel: s.tabLabel,
  icon: s.siteIcon,
  title: s.name,
  shortTitle: s.name,
  summary: s.summary,
  items: s.items,
  video: s.video,
  poster: s.poster,
}));

/** Home page "Our Services" cards, also from config/services.ts. */
export const serviceCards = serviceList.map((s) => ({
  slug: s.id,
  title: s.name,
  summary: s.card.summary,
  points: s.card.points,
  image: s.card.image,
  video: s.card.video,
}));

/** Demo of the CV Builder flow (home promo + CV Builder page). */
export const cvDemo = {
  title: "How the CV Builder works",
  description:
    "Demo of the CV builder: upload, AI improves wording, preview, pay with Mobile Money or card, download PDF.",
  video: "/brand/videos/cv-builder-demo.mp4",
  poster: "/brand/thumbnails/cv-builder-demo-thumb.jpg",
};

/** Short looping demo at the top of the CV Builder page. */
export const cvHowItWorks = {
  heading: "See how it works",
  text: "Upload your CV, let AI improve the wording, preview it, and download as PDF. GHS 20.",
  button: "Start now",
  video: "/video/hero-loop-cv.mp4",
  poster: "/video/promo-poster.jpg",
  description:
    "Demo of the CV builder: upload, AI improves wording, preview, pay with Mobile Money or card, download PDF.",
};


// "How we work" text lives in config/process.ts; "Why Framson" in config/why-us.ts.

/* ------------------------------------------------------------------ */
/* Paid products                                                       */
/* ------------------------------------------------------------------ */

export type ProductId =
  | "cv"
  | "cover-letter"
  | "cv-review"
  | "it-booking"
  | "portfolio-site"
  | "business-starter"
  | "monthly-plan";

export type Product = {
  id: ProductId;
  name: string;
  href: string;
  /** Price in GHS. `null` = not decided yet, so the product is hidden. */
  priceGhs: number | null;
  /** true when the price is a deposit, not the full price. */
  isDeposit?: boolean;
  /** e.g. "Feedback within 48 hours". `null` = not decided yet. */
  turnaround?: string | null;
  summary: string;
  features: string[];
  /** Version 1 builds only some products; the rest are planned. */
  built: boolean;
};

export const products: Product[] = [
  {
    id: "cv",
    name: "CV Builder",
    href: "/cv-builder",
    priceGhs: 20,
    summary: "Build a clean, professional CV on your phone or computer.",
    features: [
      "Free to build and preview",
      "3 clean templates that applicant tracking systems can read",
      "Pay once to download a clean PDF",
      "Edit and download again for 7 days with a secure emailed link",
      "No photo, date of birth or ID number needed",
    ],
    built: true,
  },
  {
    id: "cover-letter",
    name: "Cover Letter Builder",
    href: "/cover-letter",
    priceGhs: null, // TODO(owner): set price
    summary: "Write a clear cover letter with the same simple steps as the CV builder.",
    features: ["Free to build and preview", "Pay once to download a clean PDF"],
    built: true,
  },
  {
    id: "cv-review",
    name: "Professional CV Review",
    href: "/cv-review",
    priceGhs: null, // TODO(owner): set price
    turnaround: null, // TODO(owner): e.g. "Feedback within 48 hours"
    summary: "A person reads your CV and sends you written feedback.",
    features: ["Upload your CV", "Feedback by WhatsApp or email"],
    built: true,
  },
  {
    id: "it-booking",
    name: "IT Support or Consultation Booking",
    href: "/book",
    priceGhs: null, // TODO(owner): set deposit
    isDeposit: true,
    summary: "Book a technician or a consultation with a deposit.",
    features: ["Choose a preferred date and time", "On-site in Accra or remote"],
    built: true,
  },
  // Planned only — not built in version 1.
  {
    id: "portfolio-site",
    name: "Personal Portfolio Website",
    href: "/contact",
    priceGhs: null,
    summary: "A simple personal website for job seekers and freelancers.",
    features: [],
    built: false,
  },
  {
    id: "business-starter",
    name: "Business Website Starter",
    href: "/contact",
    priceGhs: null,
    isDeposit: true,
    summary: "A starter website package for small businesses.",
    features: [],
    built: false,
  },
  {
    id: "monthly-plan",
    name: "Monthly IT Support & Website Maintenance",
    href: "/contact",
    priceGhs: null,
    summary: "Ongoing monthly support for your systems and website.",
    features: [],
    built: false,
  },
];

/** Only products that are built AND have a price are shown or sold. */
export const visibleProducts = products.filter((p) => p.built && p.priceGhs !== null);

export function getProduct(id: ProductId) {
  return products.find((p) => p.id === id);
}

/* ------------------------------------------------------------------ */
/* Portfolio                                                           */
/* ------------------------------------------------------------------ */

// Projects live in data/projects.ts (only items with show: true are displayed).

/** Links in the top header bar. */
/** Links in the top header bar (desktop and mobile menu). "Work" hides when no projects are visible. */
export const headerNav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "CV Builder", href: "/cv-builder" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** The one button in the header. */
export const headerCta = { label: "Start a Project", href: "/contact" };

/** Links in the footer "Company" column. */
export const nav = [
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

export function formatGhs(amount: number) {
  return `GHS ${amount.toLocaleString("en-GH", { minimumFractionDigits: 0 })}`;
}
