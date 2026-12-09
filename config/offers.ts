/**
 * Offers shown as small check chips under "How we work" (and used by the final
 * call to action). Only offers with enabled: true are shown. If none are
 * enabled, the whole block is hidden.
 *
 * Rules:
 * - Do not invent numbers, timeframes, prices or guarantees.
 * - Text that needs a number is the placeholder "SET ME"; an item whose text is
 *   "SET ME" is never shown, even when enabled. Replace it first.
 * - Turn an offer on only once it is true for every customer.
 */
export type OfferId =
  | "freeConsultation"
  | "writtenQuote"
  | "payInStages"
  | "approveBeforeBuild"
  | "sameDayReply"
  | "fixedPrice"
  | "afterLaunchSupport"
  | "starterPackages";

export type Offer = { id: OfferId; enabled: boolean; title: string; text: string };

export const SET_ME = "SET ME";

export const offers: Offer[] = [
  {
    id: "freeConsultation",
    enabled: false,
    title: "Free first conversation",
    text: "Talk through your idea with us before you decide anything.",
  },
  {
    id: "writtenQuote",
    enabled: false,
    title: "Written quote",
    text: "You get the scope and price in writing before work starts.",
  },
  {
    id: "payInStages",
    enabled: false,
    title: "Pay in stages",
    text: "Split the cost into agreed stages instead of paying everything up front.",
  },
  {
    id: "approveBeforeBuild",
    enabled: false,
    title: "Approve before we build",
    text: "You see and approve the screens before building starts.",
  },
  {
    id: "sameDayReply",
    enabled: false,
    title: "Same-day reply",
    // When enabled, the final call to action also says "We reply the same day."
    text: "We reply to messages on the same day.",
  },
  {
    id: "fixedPrice",
    enabled: false,
    title: "Fixed price",
    text: "The agreed price stays the same unless the scope changes.",
  },
  {
    id: "afterLaunchSupport",
    enabled: false,
    title: "Support after launch",
    // Needs a period, e.g. how many days or months of help are included.
    text: SET_ME,
  },
  {
    id: "starterPackages",
    enabled: false,
    title: "Starter packages",
    // Needs real package prices.
    text: SET_ME,
  },
];

/** Offers that are switched on and have real text. */
export const enabledOffers = offers.filter((o) => o.enabled && o.text.trim() !== SET_ME && o.title.trim() !== SET_ME);

export const isOfferOn = (id: OfferId) => enabledOffers.some((o) => o.id === id);
