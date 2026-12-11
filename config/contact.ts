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
  text: "Send a message and we will reply by email.",

  panel: {
    title: "Reach us directly",
    text: "Prefer to talk? Message or call us.",
    nextTitle: "What happens next",
    // No reply-time promise here, and no WhatsApp in this list.
    nextSteps: [
      "You send your message, and it comes to us by email.",
      "We read it and may email you a few questions about what you need.",
      "We reply by email with our suggestions and the next steps.",
      "We agree the scope, then start.",
    ],
    /** Added after step 1 when the automatic reply is on (see lib/contact-limits.ts). */
    autoReplyStep: "We send a confirmation email to the address you entered. If you do not see it in a few minutes, check your spam folder.",
    nextNote: "No email? Check your spam folder, or",
    nextNoteLink: "message us on WhatsApp",
    button: "Prefer WhatsApp? Chat with us",
  },

  form: {
    title: "Send us a message",
    text: "Fill this in and we will reply to your email.",
    emailHelp: "We will reply to this email address.",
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
    submit: "Send message",
    sending: "Sending...",
    privacy: "We only use your details to reply to you.",
    successTitle: "Message sent",
    successText: "Thanks. We will reply to your email.",
    /** Used instead when the automatic reply is on. */
    successTextConfirm:
      "Thanks. We sent a confirmation email to the address you entered, and we will reply by email. If you do not see it in a few minutes, check your spam folder.",
    errorText: "We could not send your message. Please try again.",
    retry: "Try again",
    fallback: "Or message us on WhatsApp:",
  },
};
