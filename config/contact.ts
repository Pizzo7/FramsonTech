import { services as serviceList } from "@/config/services";

/**
 * Contact details and Contact page text — the ONE place to change them.
 * The rest of the site reads these through content/business.ts.
 *
 * Do not add an email, opening hours or any promise (such as a reply time)
 * unless it is true; leave them as null to keep them off the site.
 */
export const contactInfo = {
  whatsapp: {
    display: "059 881 6891",
    /** wa.me link without "+" or spaces. */
    href: "https://wa.me/233598816891",
  },
  phone: {
    display: "055 077 2264",
    href: "tel:+233550772264",
  },
  location: "Accra, Ghana",
  /** e.g. "hello@framsontech.com". null = not shown. */
  email: null as string | null,
  /** e.g. "Mon–Fri, 8:00am – 5:00pm". null = not shown. */
  hours: null as string | null,
};

export const contactPage = {
  heading: "Tell us what you need",
  text: "Send a message and we will reply on WhatsApp.",

  panel: {
    title: "Reach us directly",
    text: "Prefer to talk? Message or call us.",
    nextTitle: "What happens next",
    // No reply-time promise here.
    nextSteps: ["You send your message.", "We reply on WhatsApp.", "We agree the scope and next steps."],
    button: "Chat on WhatsApp",
  },

  form: {
    title: "Send us a message",
    text: "Fill this in and we will open WhatsApp with your message ready. We reply on WhatsApp or by email.",
    /**
     * Dropdown options. `slugs` matches /contact?service=... links; the old ids
     * are kept so older links still pick the right option.
     * Names come from config/services.ts.
     */
    services: [
      ...serviceList.map((s) => ({ label: s.name, slugs: [s.id, ...s.aliases] })),
      { label: "CV Builder", slugs: ["cv", "cv-builder"] },
      { label: "Other", slugs: ["other"] },
    ],
    submit: "Send on WhatsApp",
    privacy: "This opens WhatsApp with your message. We only use your details to reply to you.",
    success: {
      title: "Your message is ready in WhatsApp",
      text: "If WhatsApp did not open, tap the button below.",
      again: "Open WhatsApp again",
      another: "Send another message",
    },
  },
};
