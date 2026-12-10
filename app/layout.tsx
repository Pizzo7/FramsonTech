import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { business, home } from "@/content/business";
import { serviceNamesSentence } from "@/config/services";
import { founders, shown } from "@/config/founders";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { FloatingActions } from "@/components/site/FloatingActions";
import { wordmarkFont } from "@/lib/fonts";
import { Toaster } from "@/components/ui/Toaster";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const description = `${business.line} ${serviceNamesSentence} in ${business.location}.`;

export const metadata: Metadata = {
  metadataBase: new URL(business.siteUrl),
  title: {
    default: `${business.name} | ${business.tagline}`,
    template: `%s | ${business.name}`,
  },
  description,
  applicationName: business.name,
  openGraph: {
    type: "website",
    siteName: business.name,
    locale: "en_GH",
    title: home.headline,
    description,
  },
  twitter: { card: "summary_large_image", title: home.headline, description },
  alternates: { canonical: "/" },
};

/** Organization data for search engines: only facts from the config files. */
const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: business.name,
  url: business.siteUrl,
  founder: founders.map((f) => ({
    "@type": "Person",
    name: f.name,
    ...(shown(f.linkedin) ? { sameAs: [f.linkedin] } : {}),
  })),
};

export const viewport: Viewport = {
  themeColor: "#02163F",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${wordmarkFont.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd).replace(/</g, "\\u003c") }} />
        <MotionProvider>
          <Header />
          <main id="main" className="flex-1 overflow-x-clip">
            {children}
          </main>
          <Footer />
          <FloatingActions />
          <Toaster />
        </MotionProvider>
      </body>
    </html>
  );
}
