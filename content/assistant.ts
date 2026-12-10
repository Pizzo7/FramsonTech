/**
 * FRAMSON ASSISTANT — every answer the chat can give lives in this file.
 *
 * Rules:
 * - Only write facts you are sure of. Never add prices or promises.
 * - `keywords` are matched against what the visitor types (lower case).
 *   The answer with the most matching keywords wins. Phrases work too.
 * - If nothing matches, the `fallback` answer is shown with a WhatsApp button.
 */

import { business } from "@/content/business";
import { services as serviceList } from "@/config/services";

// Contact details come from content/business.ts (the single source).
export const assistantContact = {
  whatsapp: business.contact.whatsapp,
  phone: business.contact.phone,
  location: business.location,
};

export type AssistantAction =
  | { type: "whatsapp"; label: string; message?: string }
  | { type: "phone"; label: string }
  | { type: "link"; label: string; href: string };

export type AssistantAnswer = {
  id: string;
  keywords: string[];
  text: string;
  actions?: AssistantAction[];
};

export const assistant = {
  name: "Framson Assistant",
  label: "Automated assistant",
  greeting: "Hello! How can we help you?",
  intro:
    "I can answer simple questions about Framson Technologies. For anything else, our team is happy to help on WhatsApp.",
  privacyNote: "Please don't share passwords, card numbers or ID numbers here.",
  placeholder: "Type your question…",

  quickQuestions: [
    { label: "What services do you offer?", answer: "services" },
    { label: "How much does a website cost?", answer: "cost" },
    { label: "Where are you?", answer: "location" },
    { label: "How do I contact you?", answer: "contact" },
    { label: "Do you build CVs?", answer: "cv" },
  ],

  // Order matters when two answers match equally: the first one wins,
  // so specific topics (cost, CV) come before the general "services" answer.
  answers: [
    {
      id: "cost",
      keywords: ["cost", "price", "prices", "pricing", "how much", "charge", "fee", "fees", "quote", "budget", "afford", "cheap", "expensive"],
      text:
        "The cost depends on the project. Send us a message on WhatsApp with a few details and we'll give you a quote.",
      actions: [{ type: "whatsapp", label: "Ask for a quote on WhatsApp", message: "Hello Framson, I would like a quote for a project." }],
    },
    {
      id: "cv",
      keywords: ["cv", "cvs", "resume", "résumé", "curriculum", "cover letter", "job application"],
      text: "Our CV Builder is coming soon.",
      actions: [
        { type: "link", label: "Visit the CV Builder page", href: "/cv-builder" },
        { type: "whatsapp", label: "Ask about CVs on WhatsApp", message: "Hello Framson, I have a question about CVs." },
      ],
    },
    {
      id: "location",
      keywords: ["where", "location", "located", "address", "office", "accra", "ghana", "based", "find you", "visit"],
      text: `We are in ${assistantContact.location}.`,
      actions: [{ type: "whatsapp", label: "Message us on WhatsApp" }],
    },
    {
      id: "contact",
      keywords: ["contact", "reach", "call", "phone", "number", "whatsapp", "talk", "speak", "message", "email", "get in touch"],
      text: `You can reach us on WhatsApp at ${assistantContact.whatsapp.display} or call ${assistantContact.phone.display}.`,
      actions: [
        { type: "whatsapp", label: "Chat on WhatsApp" },
        { type: "phone", label: `Call ${assistantContact.phone.display}` },
      ],
    },
    {
      id: "services",
      keywords: [
        "service", "services", "offer", "do you do", "what do you", "help with",
        "website", "web app", "software", "saas", "mobile", "app", "android", "ios",
        "network", "networking", "wifi", "wi-fi", "lan", "router", "infrastructure",
        "it support", "support", "repair", "computer",
        "automation", "automate", "ai", "workflow", "paperwork",
      ],
      text: `We offer:\n${serviceList.map((s) => `• ${s.name}`).join("\n")}`,
      actions: [{ type: "link", label: "See our services", href: "/services" }],
    },
    {
      id: "hello",
      keywords: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening", "thanks", "thank you"],
      text: "Hello! You can tap one of the questions above, or type your own.",
    },
  ] satisfies AssistantAnswer[],

  fallback: {
    id: "fallback",
    keywords: [],
    text: "I'm not sure about that one. Please send us a message on WhatsApp and a person from our team will help you.",
    actions: [{ type: "whatsapp", label: "Ask on WhatsApp" }],
  } satisfies AssistantAnswer,
};

/** Pick the best answer for a typed question by counting keyword matches. */
export function findAnswer(question: string): AssistantAnswer {
  const text = ` ${question.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim()} `;
  let best: AssistantAnswer | null = null;
  let bestScore = 0;
  for (const a of assistant.answers) {
    let score = 0;
    for (const k of a.keywords) {
      // whole words / phrases only, so "app" does not match "happy"
      if (text.includes(` ${k} `) || text.includes(` ${k}s `)) score += k.includes(" ") ? 2 : 1;
    }
    // Greetings only win when nothing else matched.
    if (a.id === "hello" && score > 0) score = 0.5;
    if (score > bestScore) {
      best = a;
      bestScore = score;
    }
  }
  return best ?? assistant.fallback;
}
