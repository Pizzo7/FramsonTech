import { Playfair_Display, Sora } from "next/font/google";

/**
 * Font for the "FramsonTech" wordmark ONLY (header and footer).
 * To try another font, change it here, e.g. `import { Manrope } from "next/font/google"`.
 * Exposed as the CSS variable --font-wordmark (set on <html> in app/layout.tsx).
 */
export const wordmarkFont = Sora({
  weight: ["600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-wordmark",
});

/**
 * Elegant serif italic for small accents only (the founders' "Co-Founder" title).
 * Self-hosted by next/font at build time: no request to Google at runtime.
 */
export const accentFont = Playfair_Display({
  weight: ["600"],
  style: ["italic"],
  subsets: ["latin"],
  display: "swap",
});
