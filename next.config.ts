import type { NextConfig } from "next";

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
  /**
   * Service videos and posters (public/services/*.mp4 and *.jpg) never change
   * under the same name, so browsers may keep them for a year without asking
   * again. To replace one, use a new file name (see config/services.ts).
   * Only .mp4 and .jpg files match, so the /services PAGE is not cached.
   * The files are still served by Next as before, so range requests
   * (Accept-Ranges) keep working for seeking and iPhone Safari.
   */
  async headers() {
    return [
      {
        source: "/services/:file([^/]+\\.(?:mp4|jpg))",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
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
