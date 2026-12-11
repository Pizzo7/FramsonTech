/**
 * Throwaway-inbox domains the contact form refuses, plus reserved test domains
 * that can never receive mail. A short list of the common ones, not a full
 * database. Subdomains count too (e.g. "x.mailinator.com").
 */
const DISPOSABLE = new Set([
  "10minutemail.com", "10minutemail.net", "1secmail.com", "1secmail.net", "1secmail.org",
  "burnermail.io", "discard.email", "dispostable.com", "emailondeck.com", "fakeinbox.com",
  "getairmail.com", "getnada.com", "guerrillamail.biz", "guerrillamail.com", "guerrillamail.de",
  "guerrillamail.info", "guerrillamail.net", "guerrillamail.org", "guerrillamailblock.com", "grr.la",
  "mailcatch.com", "maildrop.cc", "mailinator.com", "mailinator.net", "mailnesia.com",
  "mintemail.com", "mohmal.com", "moakt.com", "mytemp.email", "sharklasers.com",
  "spam4.me", "spamgourmet.com", "temp-mail.io", "temp-mail.org", "tempail.com",
  "tempmail.com", "tempmail.net", "tempmailo.com", "tempr.email", "throwawaymail.com",
  "tmpmail.org", "trashmail.com", "trashmail.de", "yopmail.com", "yopmail.fr", "yopmail.net",
  // Reserved for examples and testing (RFC 2606): never real inboxes.
  "example.com", "example.net", "example.org",
]);
const RESERVED_TLDS = new Set(["test", "example", "invalid", "localhost", "local"]);

export function isDisposableEmail(email: string) {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  if (RESERVED_TLDS.has(domain.slice(domain.lastIndexOf(".") + 1))) return true;
  const parts = domain.split(".");
  for (let i = 0; i < parts.length - 1; i++) if (DISPOSABLE.has(parts.slice(i).join("."))) return true;
  return false;
}
