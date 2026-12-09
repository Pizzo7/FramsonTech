import type { MetadataRoute } from "next";
import { business } from "@/content/business";

const routes = [
  { path: "", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/cv-builder", priority: 0.9 },
  { path: "/pricing", priority: 0.8 },
  { path: "/contact", priority: 0.8 },
  { path: "/about", priority: 0.6 },
  { path: "/work", priority: 0.6 },
  { path: "/privacy", priority: 0.3 },
  { path: "/terms", priority: 0.3 },
  { path: "/refund-policy", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({
    url: `${business.siteUrl}${r.path}`,
    changeFrequency: "monthly",
    priority: r.priority,
  }));
}
