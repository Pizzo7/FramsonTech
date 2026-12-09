/**
 * Data bundle store promo — the ONE place to change the link, name and text.
 * Used by: home page card, footer link, CV builder step 4 (after payment only).
 *
 * Rules: no prices or numbers, no "cheapest", "instant" or "guaranteed",
 * no network logos (plain text names only).
 */
export const bundlePromo = {
  /** Set to false to hide the promo everywhere. */
  enabled: true,
  name: "Sampson Data Vault",
  url: "https://www.4ubundles.store/store/sampsondatavault?utm_source=framson&utm_medium=website",
  networks: ["MTN", "AirtelTigo", "Telecel"],

  card: {
    heading: "Need data? Buy MTN, AirtelTigo and Telecel bundles.",
    text: "Visit our bundle store to buy for yourself or someone else.",
    button: "Visit bundle store",
    note: "Opens our bundle store in a new tab.",
  },

  footer: {
    heading: "More from us",
    link: "Buy data bundles",
  },

  /** One line under "Download PDF" on CV builder step 4. */
  cvLine: {
    before: "Also need data?",
    link: "Buy bundles here",
  },
};

/** Screen-reader label for every bundle link: says it opens a new tab. */
export const bundleLinkLabel = (visible: string) => `${visible}: ${bundlePromo.name} (opens in a new tab)`;
