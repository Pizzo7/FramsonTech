/**
 * Frequently asked questions — all text lives here.
 *
 * - `page`: "home" (home page), "cv" (CV Builder page) or "both".
 * - Only items with enabled: true are shown (and added to the FAQ search data).
 * - An item whose answer is "SET ME" is never shown, even when enabled.
 * - Do not invent prices, timeframes or guarantees. Items marked CONFIRM stay
 *   off until you have checked them.
 */
export type FaqPage = "home" | "cv" | "both";
export type FaqItem = { id: string; question: string; answer: string; enabled: boolean; page: FaqPage };

export const FAQ_SET_ME = "SET ME";

export const faqSection = {
  heading: "Questions we often get",
  text: "Cannot find your answer? Message us on WhatsApp.",
  stillTitle: "Still have a question?",
  whatsappButton: "Chat on WhatsApp",
  enquiryLink: "Send an enquiry",
};

export const faqItems: FaqItem[] = [
  {
    id: "services",
    page: "home",
    enabled: true,
    question: "What services does Framson offer?",
    answer:
      "We build websites and online stores, web apps and custom software, AI and business automation, and mobile apps. We also set up networking and Wi-Fi and provide IT support.",
  },
  {
    id: "start",
    page: "home",
    enabled: true,
    question: "How do I start a project?",
    answer:
      "Send us a message on WhatsApp or use the contact form. Tell us what you need and we will discuss it with you and agree the scope and next steps.",
  },
  {
    id: "timeline",
    page: "home",
    enabled: true,
    question: "How long will my project take?",
    answer: "It depends on the size of the work. We agree a timeline with you before we start.",
  },
  {
    id: "cost",
    page: "home",
    enabled: true,
    question: "How much will my project cost?",
    answer: "The cost depends on what you need. Tell us about it and we will give you a quote.",
  },
  {
    id: "cv-how",
    page: "both",
    enabled: true,
    question: "How does the CV Builder work?",
    answer:
      "Upload your old CV or fill in our guided form. AI improves the wording without adding anything that is not in your CV, and you approve every change. You preview it for free, then pay to download a clean PDF.",
  },
  {
    id: "cv-price",
    page: "both",
    enabled: true,
    // Note: online payments (Paystack) are not switched on yet on this site.
    question: "How much does a CV cost?",
    answer: "A CV costs GHS 20. You pay with Mobile Money or card through Paystack.",
  },
  {
    id: "cv-data",
    page: "both",
    enabled: false, // CONFIRM against the Privacy Policy page before enabling
    question: "What happens to my CV and personal details?",
    answer: "We use them only to make your CV. Your files and CV data are deleted after 30 days, or sooner if you ask us.",
  },
  {
    id: "payment",
    page: "home",
    enabled: true,
    question: "Which payment methods do you accept?",
    answer:
      "CVs are paid by Mobile Money or card through Paystack. For other work, we agree payment terms with you before we start.",
  },
  {
    id: "hosting",
    page: "home",
    enabled: false, // CONFIRM
    question: "Do you handle hosting and domain names?",
    answer: FAQ_SET_ME,
  },
  {
    id: "self-edit",
    page: "home",
    enabled: false, // CONFIRM
    question: "Can I update the website myself?",
    answer: FAQ_SET_ME,
  },
  {
    id: "outside-accra",
    page: "home",
    enabled: false, // CONFIRM
    question: "Do you work with businesses outside Accra?",
    answer: FAQ_SET_ME,
  },
  {
    id: "support",
    page: "home",
    enabled: false, // CONFIRM
    question: "Do you offer support after launch?",
    answer: FAQ_SET_ME,
  },
];

/** Items shown on a page: enabled, real answer, and meant for that page ("both" shows on home and cv). */
export function faqFor(page: "home" | "cv") {
  return faqItems.filter((f) => f.enabled && f.answer.trim() !== FAQ_SET_ME && (f.page === page || f.page === "both"));
}
