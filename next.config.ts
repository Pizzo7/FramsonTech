import type { NextConfig } from "next";

/** Folders in public/ that hold media (videos, posters, images, logos). */
const MEDIA_DIRS = "brand|founders|team|framson-illustrations|framson-website-kit|images|projects|services|video|fonts";
/** File types cached for a year. */
const MEDIA_EXT = "mp4|webm|jpg|jpeg|png|webp|avif|gif|svg|ico|woff2|woff|ttf|otf";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // Native / Node-only packages used by the CV builder on the server (not bundled).
  // (@react-pdf/renderer is already on Next's built-in list.)
  serverExternalPackages: ["@napi-rs/canvas", "unpdf", "mammoth"],
  partialPrefetching: true,
  images: {
    // Optimised images are kept for 30 days. A CHANGED image needs a NEW file
    // name (e.g. team-v2.jpg), or visitors may keep seeing the old one.
    minimumCacheTTL: 2592000,
  },
  /**
   * Caching. HTML pages and /_next/static are left to Next.js / Vercel:
   * pages are checked on every visit (so a new deploy shows at once) and
   * /_next/static is already immutable.
   *
   * Media in public/ is cached for a year and never checked again, so a
   * CHANGED file needs a NEW name (e.g. websites-v2.mp4). See the notes in
   * config/services.ts and data/projects.ts. Only file names with an
   * extension match, so pages like /services are never caught by these rules.
   * Files are still served by Next as before, so range requests
   * (Accept-Ranges) keep working for seeking and iPhone Safari.
   */
  async headers() {
    const year = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    const hour = [{ key: "Cache-Control", value: "public, max-age=3600" }];
    return [
      {
        source: `/:dir(${MEDIA_DIRS})/:file(.+\\.(?:${MEDIA_EXT}))`,
        headers: year,
      },
      {
        source: "/:file(favicon\\.ico|icon\\.svg|apple-icon\\.png|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml|opengraph-image\\.png|twitter-image\\.png)",
        headers: hour,
      },
      // API routes carry form data and CVs: never stored by browsers or CDNs.
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
