import type { MetadataRoute } from "next";
import { business } from "@/content/business";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private areas: admin, payment returns, personal edit links, the raw brand kit.
      disallow: ["/admin", "/api/", "/checkout/", "/my/", "/framson-website-kit/"],
    },
    sitemap: `${business.siteUrl}/sitemap.xml`,
  };
}
