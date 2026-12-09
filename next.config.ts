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
