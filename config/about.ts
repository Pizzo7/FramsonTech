/**
 * All the text on the About page. Anything left empty ("") or set to "SET ME"
 * is hidden.
 */
export const about = {
  heading: "Technology that helps your business build, automate and grow.",
  intro: "Framson Technologies is a technology company in Accra, Ghana. We build websites, software and apps, automate everyday work, set up networks, and keep your computers running.",
  whoWeAre: {
    heading: "Who we are",
    paragraphs: [
      "Many businesses in Ghana still run on paper, scattered chats and slow, manual work. We started Framson to change that with technology that is simple to use and fits how your business already works.",
      "We build websites, web apps and mobile apps, automate everyday business tasks, set up office networks and Wi-Fi, and give practical IT support. Whatever the size of the job, we explain things in plain language and agree the plan with you before we build.",
    ],
    principles: [
      "Plain language, no jargon",
      "Built to work on phones",
      "You approve the plan before we build",
    ],
  },
  founder: {
    name: "Dzineli Sampson Wovenu",
    role: "Founder",
    bio: "Dzineli designs and builds web and mobile products, from business websites to full systems such as an online attachment management platform and a telehealth app. He leads Framson's projects from the first conversation to launch, and he is the person you talk to on WhatsApp.",
    photo: "", // path in public/, empty until I add one
  },
  teamPhoto: "", // path in public/, empty until I add one
  closing: { heading: "Tell us what you need.", text: "Send a message and we will reply with the next steps." },
};

/** True when a text should be shown: not empty and not a "SET ME" placeholder. */
export const filled = (s: string) => s.trim() !== "" && s.trim() !== "SET ME";
