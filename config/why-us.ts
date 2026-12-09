/**
 * "Why choose Framson" section — all text lives here.
 * Every card is a claim: lines marked CONFIRM must be checked as true before launch.
 * Only cards with enabled: true are shown. Set enabled: false to hide one.
 * No numbers, timeframes, guarantees or testimonials.
 *
 * Icons (Lucide): "phone" | "wallet" | "message" | "file" | "layers" | "lifebuoy" | "shield" | "handshake"
 */
export type WhyIcon = "phone" | "wallet" | "message" | "file" | "layers" | "lifebuoy" | "shield" | "handshake";

export type WhyCard = { enabled: boolean; icon: WhyIcon; title: string; text: string; /** Navy card. Keep to one. */ highlight?: boolean };

export const whySection = {
  label: "Why Framson",
  heading: "Built for businesses in Ghana",
  text: "Simple, clear, and made to work on the devices your customers use.",

  /** Shown in this order. The card with highlight: true is navy (same size as the others). */
  cards: [
    {
      enabled: true, // CONFIRM
      icon: "phone",
      title: "Mobile-first",
      text: "Every site and app is tested on phones first.",
    },
    {
      enabled: true, // CONFIRM
      icon: "message",
      title: "Talk to the builder",
      text: "Message the person doing the work, on WhatsApp.",
      highlight: true,
    },
    {
      enabled: true, // CONFIRM: online payments (Paystack) are not switched on yet on this site.
      icon: "wallet",
      title: "Pay your way",
      text: "Prices in GHS. Mobile Money and cards accepted.",
    },
    {
      enabled: true, // CONFIRM
      icon: "file",
      title: "Clear scope and quotes",
      text: "You approve the plan and price before we start.",
    },
    {
      enabled: true, // CONFIRM
      icon: "layers",
      title: "Built to last",
      text: "Clean, maintainable code that others can continue.",
    },
    {
      enabled: true, // CONFIRM
      icon: "lifebuoy",
      title: "Support after launch",
      text: "Help when something breaks or needs changing.",
    },
  ] satisfies WhyCard[],
};
