import { Sora } from "next/font/google";

/**
 * Font for the "Framson Technologies" wordmark ONLY (header and footer).
 * To try another font, change it here, e.g. `import { Manrope } from "next/font/google"`.
 * Exposed as the CSS variable --font-wordmark (set on <html> in app/layout.tsx).
 */
export const wordmarkFont = Sora({
  weight: ["600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-wordmark",
});
