/**
 * Limits for the AI features — the ONE place to change them.
 * Enforced on the server (the browser only uses them to show counts and box sizes).
 * Manual editing of a CV is never limited.
 */
export const AI_LIMITS = {
  /** Characters per chat message (CV edit chat and site chat). */
  messageMaxChars: 300,
  /** Earlier messages sent to the AI with each new one (both chats). */
  historyMessages: 6,

  cv: {
    /** "Ask the AI to change something" edits per CV session. The first automatic refine does not count. */
    editsPerSession: 5,
    /** A CV session (and its edit counter) ends this long after the CV was added. */
    sessionHours: 24,
    /** AI calls per IP address per hour: automatic refine plus edit requests (protection against bots). */
    aiCallsPerIpPerHour: 15,
  },

  siteChat: {
    /** Messages per browser session (24 hours). */
    messagesPerSession: 20,
    /** Messages per IP address per hour. */
    messagesPerIpPerHour: 40,
    /** Longest answer, in tokens (about 3 to 5 sentences). */
    maxAnswerTokens: 300,
  },
} as const;
