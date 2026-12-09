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

export type ServiceSlug = "web" | "software" | "mobile" | "networking" | "support";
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
  location: "Accra, Ghana",

  contact: {
    // Settled by the owner's brief on 2026-12-09.
    whatsapp: {
      display: "059 881 6891",
      href: "https://wa.me/233598816891",
    },
    phone: {
      display: "055 077 2264",
      href: "tel:+233550772264",
    },
    // TODO(owner): add your enquiry email, e.g. "hello@framsontech.com"
    email: null as string | null,
  },

  // TODO(owner): e.g. "Mon–Fri, 8:00am – 5:00pm"
  hours: null as string | null,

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

export type Service = {
  slug: ServiceSlug;
  icon: IconName;
  title: string;
  shortTitle: string;
  /** Very short name for the Services page tabs. */
  tabLabel: string;
  summary: string;
  items: string[];
  video: string;
  poster: string | null;
};

export const services: Service[] = [
  {
    slug: "web",
    tabLabel: "Web",
    icon: "web",
    title: "Website & Web Application Development",
    shortTitle: "Website & Web Apps",
    summary:
      "We design and develop professional, responsive websites and web applications that strengthen your online presence.",
    items: [
      "Business & corporate websites",
      "E-commerce platforms",
      "Landing pages & portfolios",
      "Custom web applications",
    ],
    video: "/brand/videos/2-web-software.mp4",
    poster: "/brand/thumbnails/2-web-software-thumb.jpg",
  },
  {
    slug: "software",
    tabLabel: "Software",
    icon: "software",
    title: "Custom Software & SaaS Development",
    shortTitle: "Custom Software & SaaS",
    summary:
      "We build tailored software solutions and scalable SaaS platforms to automate processes and boost productivity.",
    items: [
      "Business management systems",
      "Inventory & logistics solutions",
      "CRM and customer management",
      "Custom dashboards",
    ],
    video: "/brand/videos/framson-website.mp4",
    poster: "/brand/thumbnails/framson-website-thumb.jpg", // frame taken from the video
  },
  {
    slug: "mobile",
    tabLabel: "Mobile",
    icon: "mobile",
    title: "Mobile Application Development",
    shortTitle: "Mobile Apps",
    summary:
      "We develop intuitive mobile applications that connect businesses with their customers on Android and iOS.",
    items: [
      "Android & iOS apps",
      "Business & productivity apps",
      "Customer-facing applications",
      "Integrated mobile platforms",
    ],
    video: "/brand/videos/3-mobile-apps.mp4",
    poster: "/brand/thumbnails/3-mobile-apps-thumb.jpg",
  },
  {
    slug: "networking",
    tabLabel: "Networking",
    icon: "network",
    title: "Networking & IT Infrastructure",
    shortTitle: "Networking & IT Infrastructure",
    summary: "We help businesses set up reliable and secure network infrastructure.",
    items: [
      "LAN & Wi-Fi network setup",
      "Router & switch configuration",
      "Network troubleshooting",
      "Network maintenance",
    ],
    video: "/brand/videos/4-networking.mp4",
    poster: "/brand/thumbnails/4-networking-thumb.jpg",
  },
  {
    slug: "support",
    tabLabel: "IT Support",
    icon: "support",
    title: "IT Support & Technology Services",
    shortTitle: "IT Support & Technology Services",
    summary: "We provide dependable technical support to keep your systems running well.",
    items: [
      "Computer setup & troubleshooting",
      "Hardware & software support",
      "Software installation & configuration",
      "IT maintenance and assistance",
    ],
    video: "/brand/videos/5-it-support.mp4",
    poster: "/brand/thumbnails/5-it-support-thumb.jpg",
  },
];

/* ------------------------------------------------------------------ */
/* Home page "Our Services" cards                                      */
/* Video and poster come from `services` above (same slug).           */
/* ------------------------------------------------------------------ */

/** Home page "Our Services" cards. Each shows an image (the Services page keeps the videos). */
export const serviceCards: {
  slug: ServiceSlug;
  title: string;
  summary: string;
  points: [string, string, string];
  image: { src: string; alt: string };
}[] = [
  {
    slug: "web",
    title: "Websites & Web Apps",
    summary: "Fast, modern websites that help customers find and trust your business.",
    points: ["Business websites", "Online stores", "Web applications"],
    image: { src: "/images/coding.png", alt: "A developer writing code on a laptop and two monitors" },
  },
  {
    slug: "software",
    title: "Custom Software & SaaS",
    summary: "Systems built around the way your business works.",
    points: ["Inventory and sales", "Customer management", "Dashboards"],
    image: { src: "/images/software-development.png", alt: "A laptop showing the words Software Development, surrounded by technology icons" },
  },
  {
    slug: "mobile",
    title: "Mobile Apps",
    summary: "Android and iOS apps your customers and staff can use anywhere.",
    points: ["Customer apps", "Business apps", "Connected platforms"],
    image: { src: "/brand/thumbnails/3-mobile-apps-thumb.jpg", alt: "Three phone screens showing shop, delivery and booking apps" },
  },
  {
    slug: "networking",
    title: "Networking & IT Infrastructure",
    summary: "Reliable office networks, set up and maintained.",
    points: ["LAN and Wi-Fi", "Routers and switches", "Troubleshooting"],
    image: { src: "/images/networking.png", alt: "Blue network cables plugged into a server rack" },
  },
  {
    slug: "support",
    title: "IT Support & Technology Services",
    summary: "Help when computers and software stop working.",
    points: ["Setup and repairs", "Software installation", "Maintenance"],
    image: { src: "/images/it-support.png", alt: "A smiling IT support agent wearing a headset at a computer" },
  },
];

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

export const showreel = {
  title: "See what we do",
  video: "/brand/videos/1-hero-loop.mp4",
  poster: "/brand/thumbnails/1-hero-loop-thumb.jpg",
};

export const process: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "chat",
    title: "Discuss",
    text: "We listen to your goals, your challenges and what you want to achieve.",
  },
  {
    icon: "plan",
    title: "Plan",
    text: "We agree on what to build, the timeline and the cost before work starts.",
  },
  {
    icon: "build",
    title: "Build",
    text: "We design, build and test your solution, and keep you updated along the way.",
  },
  {
    icon: "lifebuoy",
    title: "Support",
    text: "After launch, we help with fixes, updates and questions.",
  },
];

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
export const headerNav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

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
