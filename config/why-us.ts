/**
 * "Why choose Framson" section — all text lives here.
 * Every card is a claim: lines marked CONFIRM must be checked as true before launch.
 * No numbers, timeframes, guarantees or testimonials.
 *
 * Icons (Lucide): "phone" | "wallet" | "message" | "file" | "layers" | "lifebuoy" | "shield" | "handshake"
 */
export type WhyIcon = "phone" | "wallet" | "message" | "file" | "layers" | "lifebuoy" | "shield" | "handshake";

export const whySection = {
  label: "Why Framson",
  heading: "Built for businesses in Ghana",
  text: "Simple, clear, and made to work on the devices your customers use.",

  /** The FIRST card is the wide navy one (the point we most want remembered). */
  cards: [
    {
      icon: "message" as WhyIcon,
      title: "Talk to the builder",
      text: "Message the person doing the work, on WhatsApp.", // CONFIRM
    },
    {
      icon: "phone" as WhyIcon,
      title: "Mobile-first",
      text: "Every site and app is tested on phones first.", // CONFIRM
    },
    {
      icon: "wallet" as WhyIcon,
      title: "Pay your way",
      // CONFIRM: online payments (Paystack) are not switched on yet on this site.
      text: "Prices in GHS. Mobile Money and cards accepted.",
    },
    {
      icon: "file" as WhyIcon,
      title: "Clear scope and quotes",
      text: "You approve the plan and price before we start.", // CONFIRM
    },
    {
      icon: "layers" as WhyIcon,
      title: "Built to last",
      text: "Clean, maintainable code that others can continue.", // CONFIRM
    },
    {
      icon: "lifebuoy" as WhyIcon,
      title: "Support after launch",
      text: "Help when something breaks or needs changing.", // CONFIRM
    },
  ],

  /**
   * Small chips under the cards. Only items with confirmed: true are shown.
   * Set confirmed to true once you have checked each one is true.
   */
  chips: [
    { label: "Mobile Money", confirmed: false }, // CONFIRM (payments not live yet)
    { label: "Card payments", confirmed: false }, // CONFIRM (payments not live yet)
    { label: "Clear written quotes", confirmed: false }, // CONFIRM
    { label: "WhatsApp support", confirmed: false }, // CONFIRM
  ],
};
