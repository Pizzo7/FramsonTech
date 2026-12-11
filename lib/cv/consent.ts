/**
 * The consent a person gives before their CV is read and sent to the AI.
 * Change CONSENT_VERSION whenever the wording changes, so we know what was agreed to.
 * The browser sends { consent: true, consentVersion } with every refine request,
 * and the server refuses the request without it.
 */
export const CONSENT_VERSION = "2026-12";

/** Shown next to the checkbox, followed by a link to the Privacy Policy. */
export const CONSENT_TEXT =
  "I agree that Framson Technologies can read my CV and send its text to Anthropic, our AI provider, to improve it. My file is only used to make my CV. See the";

/** Shown when someone tries to continue without ticking the box. */
export const CONSENT_NEEDED = "Please tick the box to continue.";
