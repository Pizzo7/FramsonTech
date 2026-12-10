import type { IconName } from "@/content/business";
import { serviceBlur } from "@/config/service-blur";

/**
 * The five services — the ONE place for their names, descriptions and media.
 * Everything on the site (home cards, Services page, footer, contact form,
 * page descriptions) reads from here, so a name is written once.
 *
 * `id` is used in links and anchors: /services#websites and /contact?service=websites.
 * `aliases` are the old ids, so older links keep working.
 *
 * The CV Builder is not a service card. It is its own page, linked from the
 * footer and the home page.
 */
export type ServiceId = "websites" | "web-apps" | "mobile-apps" | "networking" | "it-support";
export type ServiceIcon = "monitor" | "code-2" | "smartphone" | "network" | "wrench";

export type Service = {
  id: ServiceId;
  /** Old ids that still point here. */
  aliases: string[];
  /** The one true name, used everywhere. */
  name: string;
  /** Short name for the tabs on the Services page. */
  tabLabel: string;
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
  video: string;
  poster: string | null;
  /** Home page card. */
  card: {
    summary: string;
    points: [string, string, string];
    /** WebP in public/images/services (originals are kept in assets-originals/). */
    image: { src: string; alt: string; blurDataURL: string };
    /** Optional looping video shown instead of the image. */
    video?: { src: string; poster: string; label: string };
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
    video: "/brand/videos/2-web-software.mp4",
    poster: "/brand/thumbnails/2-web-software-thumb.jpg",
    card: {
      summary: "Fast, modern websites that help customers find and trust your business.",
      points: ["Business websites", "Online stores", "Landing pages"],
      image: { src: "/images/services/websites.webp", blurDataURL: serviceBlur.websites, alt: "A developer writing code on a laptop and two monitors" },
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
    video: "/brand/videos/framson-website.mp4",
    poster: "/brand/thumbnails/framson-website-thumb.jpg", // frame taken from the video
    card: {
      summary: "Dashboards, portals and booking systems, built around how your business works.",
      points: ["Inventory and sales", "Customer management", "Dashboards"],
      image: {
        src: "/images/services/web-apps.webp",
        blurDataURL: serviceBlur["web-apps"],
        alt: "A laptop showing the words Software Development, surrounded by technology icons",
      },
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
    video: "/brand/videos/3-mobile-apps.mp4",
    poster: "/brand/thumbnails/3-mobile-apps-thumb.jpg",
    card: {
      summary: "Android and iOS apps your customers and staff can use anywhere.",
      points: ["Customer apps", "Business apps", "Connected platforms"],
      image: { src: "/images/services/mobile-apps.webp", blurDataURL: serviceBlur["mobile-apps"], alt: "Three phone screens showing shop, delivery and booking apps" },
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
    video: "/brand/videos/4-networking.mp4",
    poster: "/brand/thumbnails/4-networking-thumb.jpg",
    card: {
      summary: "Reliable office networks and Wi-Fi, set up and maintained.",
      points: ["LAN and Wi-Fi", "Routers and switches", "Troubleshooting"],
      image: { src: "/images/services/networking.webp", blurDataURL: serviceBlur.networking, alt: "Blue network cables plugged into a server rack" },
      video: {
        src: "/framson-website-kit/videos/4-networking.mp4",
        poster: "/brand/thumbnails/4-networking-thumb.jpg",
        label: "Networking & Wi-Fi video",
      },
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
    video: "/brand/videos/5-it-support.mp4",
    poster: "/brand/thumbnails/5-it-support-thumb.jpg",
    card: {
      summary: "Help when computers and software stop working.",
      points: ["Setup and repairs", "Software installation", "Maintenance"],
      image: { src: "/images/services/it-support.webp", blurDataURL: serviceBlur["it-support"], alt: "A smiling IT support agent wearing a headset at a computer" },
    },
  },
];

/** Find a service by its id or one of its old ids. */
export const findService = (idOrAlias: string) =>
  services.find((s) => s.id === idOrAlias || s.aliases.includes(idOrAlias));

/** Plain list of names, for page descriptions. */
export const serviceNamesSentence = "Websites and online stores, web apps and custom software, mobile apps, networking and Wi-Fi, and IT support";
