import type { IconName } from "@/content/business";

/**
 * The six services — the ONE place for their names, descriptions and media.
 * Everything on the site (home cards, Services page, footer, contact form,
 * page descriptions) reads from here, so a name is written once.
 *
 * `id` is used in links and anchors: /services#websites and /contact?service=websites.
 * `aliases` are the old ids, so older links keep working.
 *
 * The CV Builder is not a service card. It is its own page, linked from the
 * footer and the home page.
 */
export type ServiceId = "websites" | "web-apps" | "ai-automation" | "mobile-apps" | "networking" | "it-support";
export type ServiceIcon = "monitor" | "code-2" | "bot" | "smartphone" | "network" | "wrench";

export type Service = {
  id: ServiceId;
  /** Old ids that still point here. */
  aliases: string[];
  /** The one true name, used everywhere. */
  name: string;
  /** Short name for the tabs on the Services page. */
  tabLabel: string;
  /** Name in the header's Services menu and the footer, if shorter than `name`. */
  menuLabel?: string;
  /** Services page button, if not the usual "Discuss your project". */
  ctaLabel?: string;
  /** One short line, shown in the header's Services menu. */
  short: string;
  /** Lucide icon name, shown in the header's Services menu. */
  icon: ServiceIcon;
  /** Where the service lives on the Services page. */
  href: `/services#${ServiceId}`;
  /** Icon used elsewhere on the site. */
  siteIcon: IconName;
  /** Services page: one or two sentences. */
  summary: string;
  /** Services page: what is included. */
  items: string[];
  /**
   * Short muted loop and its poster, in public/services/. Used on the home
   * cards (phone stack and desktop grid) and on the Services page.
   *
   * These files are cached by browsers for a year and never checked again
   * (see headers() in next.config.ts), like everything in public/. So to REPLACE a video or poster, give
   * the new file a NEW name (for example websites-v2.mp4) and change it here.
   * Overwriting a file with the same name means visitors keep the old one.
   */
  video: string;
  poster: string;
  /** Screen-reader name for the video, e.g. "Websites and online stores preview". */
  videoLabel: string;
  /** Home page card. */
  card: {
    summary: string;
    points: [string, string, string];
  };
};

export const services: Service[] = [
  {
    id: "websites",
    aliases: ["web"],
    name: "Websites & Online Stores",
    tabLabel: "Websites",
    short: "Fast, modern websites that help customers find and trust you.",
    icon: "monitor",
    href: "/services#websites",
    siteIcon: "web",
    summary:
      "We design and build professional, responsive websites and online stores that strengthen your online presence.",
    items: ["Business & corporate websites", "Online stores", "Landing pages & portfolios", "Booking and enquiry forms"],
    video: "/services/websites.mp4",
    poster: "/services/websites.jpg",
    videoLabel: "Websites and online stores preview",
    card: {
      summary: "Fast, modern websites that help customers find and trust your business.",
      points: ["Business websites", "Online stores", "Landing pages"],
    },
  },
  {
    id: "web-apps",
    aliases: ["software"],
    name: "Web Apps & Custom Software",
    tabLabel: "Web apps",
    short: "Dashboards, portals and booking systems built for your business.",
    icon: "code-2",
    href: "/services#web-apps",
    siteIcon: "software",
    summary:
      "We build software that people use online, such as dashboards, portals and booking systems, shaped around the way your business works.",
    items: ["Business management systems", "Inventory & logistics", "Customer records and CRM", "Dashboards and portals"],
    video: "/services/web-apps.mp4",
    poster: "/services/web-apps.jpg",
    videoLabel: "Web apps and custom software preview",
    card: {
      summary: "Dashboards, portals and booking systems, built around how your business works.",
      points: ["Inventory and sales", "Customer management", "Dashboards"],
    },
  },
  {
    id: "ai-automation",
    aliases: ["automation", "ai"],
    name: "AI & Business Automation",
    tabLabel: "AI & automation",
    menuLabel: "AI & Automation",
    ctaLabel: "Talk to us about automation",
    short: "Repeated, manual work turned into simple automated systems.",
    icon: "bot",
    href: "/services#ai-automation",
    siteIcon: "automation",
    summary:
      "We find the work your team repeats every day and turn it into a simple automated system. Paper and manual processes become digital, so your team spends less time on admin.",
    items: [
      "Turn paper forms, receipts and records into digital ones",
      "Automate repeated tasks like data entry, reminders and reports",
      "Connect the tools you already use, like WhatsApp, email and spreadsheets",
      "AI assistants that help answer customer questions and sort requests",
      "Custom dashboards that show your numbers in one place",
    ],
    video: "/services/ai-automation.mp4",
    poster: "/services/ai-automation.jpg",
    videoLabel: "AI and business automation preview",
    card: {
      summary: "We find the work your team repeats every day and turn it into a simple automated system.",
      points: [
        "Turn paper and manual processes into digital ones",
        "Automate repeated tasks, reminders and reports",
        "AI assistants for data entry and customer replies",
      ],
    },
  },
  {
    id: "mobile-apps",
    aliases: ["mobile"],
    name: "Mobile Apps",
    tabLabel: "Mobile apps",
    short: "Android and iOS apps for your customers or your team.",
    icon: "smartphone",
    href: "/services#mobile-apps",
    siteIcon: "mobile",
    summary: "We build Android and iOS apps that connect your business with the people who use it.",
    items: ["Android & iOS apps", "Business & productivity apps", "Customer-facing apps", "Connected mobile platforms"],
    video: "/services/mobile-apps.mp4",
    poster: "/services/mobile-apps.jpg",
    videoLabel: "Mobile apps preview",
    card: {
      summary: "Android and iOS apps your customers and staff can use anywhere.",
      points: ["Customer apps", "Business apps", "Connected platforms"],
    },
  },
  {
    id: "networking",
    aliases: [],
    name: "Networking & Wi-Fi",
    tabLabel: "Networking",
    short: "Office networks and Wi-Fi, set up and fixed.",
    icon: "network",
    href: "/services#networking",
    siteIcon: "network",
    summary: "We set up reliable office networks and Wi-Fi, and keep them running.",
    items: ["LAN & Wi-Fi setup", "Router & switch configuration", "Network troubleshooting", "Network maintenance"],
    video: "/services/networking.mp4",
    poster: "/services/networking.jpg",
    videoLabel: "Networking and Wi-Fi preview",
    card: {
      summary: "Reliable office networks and Wi-Fi, set up and maintained.",
      points: ["LAN and Wi-Fi", "Routers and switches", "Troubleshooting"],
    },
  },
  {
    id: "it-support",
    aliases: ["support"],
    name: "IT Support",
    tabLabel: "IT support",
    short: "Computer setup, troubleshooting and maintenance.",
    icon: "wrench",
    href: "/services#it-support",
    siteIcon: "support",
    summary: "We provide dependable technical help to keep your computers and software running well.",
    items: ["Computer setup & troubleshooting", "Hardware & software support", "Software installation", "Ongoing maintenance"],
    video: "/services/it-support.mp4",
    poster: "/services/it-support.jpg",
    videoLabel: "IT support preview",
    card: {
      summary: "Help when computers and software stop working.",
      points: ["Setup and repairs", "Software installation", "Maintenance"],
    },
  },
];

/** Find a service by its id or one of its old ids. */
export const findService = (idOrAlias: string) =>
  services.find((s) => s.id === idOrAlias || s.aliases.includes(idOrAlias));

/** Plain list of names, for page descriptions. */
export const serviceNamesSentence =
  "Websites and online stores, web apps and custom software, AI and business automation, mobile apps, networking and Wi-Fi, and IT support";
