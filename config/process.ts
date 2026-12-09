/**
 * "How we work" section — all text lives here.
 * Lines marked CONFIRM are promises to customers: check each one is true before launch.
 * Do not add prices, timeframes or the word "free" unless you mean them.
 *
 * Icons (Lucide): "search" | "pen" | "code" | "rocket" | "message" | "lifebuoy" | "layout" | "wrench"
 * (The step cards do not show icons at the moment; the field is kept so you can bring them back.)
 */
export type ProcessIcon = "search" | "pen" | "code" | "rocket" | "message" | "lifebuoy" | "layout" | "wrench";

export const processSection = {
  label: "How we work",
  heading: "From idea to launch in four clear steps",
  text: "You always know what is happening and what comes next.", // CONFIRM

  steps: [
    {
      icon: "search" as ProcessIcon,
      title: "Discover",
      text: "We talk through your goals, your users and what the system must do.",
      result: "a clear scope and a written quote.", // CONFIRM
    },
    {
      icon: "pen" as ProcessIcon,
      title: "Design",
      text: "We plan the screens and how each part works, and share them with you.",
      result: "screens you can approve before we build.", // CONFIRM
    },
    {
      icon: "code" as ProcessIcon,
      title: "Build",
      text: "We build and test the system, and keep you updated as it comes together.",
      result: "a working version you can test on your phone.", // CONFIRM
    },
    {
      icon: "rocket" as ProcessIcon,
      title: "Launch and support",
      text: "We put it live, show your team how to use it, and stay on hand.",
      result: "go-live, a handover, and help after launch.", // CONFIRM
    },
  ],

  cta: { label: "Start with a conversation", href: "/contact" },
  /** Small line under the button; links to the WhatsApp number in content/business.ts. */
  whatsappLine: "Or message us on WhatsApp",
};
