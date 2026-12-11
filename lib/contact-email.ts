import "server-only";
import type { z } from "zod";
import type { contactSchema } from "@/lib/contact-schema";
import { business } from "@/content/business";

type Enquiry = z.output<typeof contactSchema>;

/** Make visitor text safe to put inside HTML. */
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Remove line breaks and control characters, so text can never add an email header. */
export const headerSafe = (s: string) => s.replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim();

/** "Other" (or no choice) is not a real service name, so it is left out of wording. */
const serviceLabel = (service: string) => (service && service !== "Other" ? service : "");

/** Reply-To for the enquiry: "Name <email>" when there is a name (already checked by the schema). */
export function enquiryReplyTo(e: Enquiry) {
  const name = headerSafe(e.name).replace(/["<>]/g, "");
  return name ? `${name} <${e.email}>` : e.email;
}

/** "Hi Ama," from the first word of the name only (max 30 characters), or "Hi there,". */
export function greetingFor(name: string) {
  const first = headerSafe(name).split(" ")[0]?.slice(0, 30) ?? "";
  return first ? `Hi ${first.charAt(0).toLocaleUpperCase("en") + first.slice(1)},` : "Hi there,";
}

/** The email that comes to the business. Reply-To is set by the sender (see enquiryReplyTo). */
export function enquiryEmail(e: Enquiry, sentAt: Date) {
  const when = `${new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Accra" }).format(sentAt)} (Ghana time)`;
  const name = headerSafe(e.name);
  const service = serviceLabel(e.service);
  const rows: [string, string][] = [
    ...(name ? ([["Name", name]] as [string, string][]) : []),
    ["Email", e.email],
    ...(e.phone ? ([["Phone", e.phone]] as [string, string][]) : []),
    ["Service", e.service],
    ["Sent", when],
  ];
  return {
    // No name: the email address stands in for it. Everything in the subject is header-safe.
    subject: headerSafe(`New enquiry from ${name || e.email}${service ? `: ${service}` : ""}`),
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nMessage:\n${e.message}\n`,
    html: `<div style="font-family:Arial,sans-serif;color:#0B1B3F;line-height:1.5">
<h2 style="margin:0 0 16px">New enquiry from the website</h2>
<table cellpadding="0" cellspacing="0" style="border-collapse:collapse">
${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#475569">${k}</td><td style="padding:4px 0"><strong>${escapeHtml(v)}</strong></td></tr>`).join("\n")}
</table>
<p style="margin:16px 0 4px;color:#475569">Message</p>
<p style="margin:0;white-space:pre-wrap;border:1px solid #E2E8F0;border-radius:8px;padding:12px">${escapeHtml(e.message)}</p>
</div>`,
  };
}

const SITE_LABEL = "www.framsontech.com";
const SITE_URL = "https://www.framsontech.com";
/**
 * Logo for the top of the automatic reply. A PNG (Gmail blocks SVG), on the exact
 * www host from the site URL setting, because some email apps do not follow redirects.
 */
const LOGO_URL = new URL("/email/framson-logo.png", business.siteUrl).href;

/**
 * Automatic reply to the visitor. Wording as approved by the owner; do not add
 * reply times, prices or claims. It never repeats the visitor's message or full
 * name: only the first word of the name and the service they picked from the list.
 */
export function autoReplyEmail(service: string, name = "") {
  const greeting = greetingFor(name);
  const about = serviceLabel(service);
  const para = [
    `Thank you for contacting Framson Technologies. This is an automatic message to let you know that we received your enquiry${about ? ` about ${about}` : ""}.`,
    "You do not need to do anything else. One of our team will read your message and reply to you by email shortly.",
    "If you want to add something, just reply to this email.",
  ];
  const signOff = ["Build. Automate. Grow.", "Framson Technologies", "Accra, Ghana"];

  const text = `${greeting}\n\n${para.join("\n\n")}\n\n${signOff.join("\n")}\n${SITE_LABEL}\n`;

  const p = (s: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#0B1B3F">${s}</p>`;
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>We received your message</title></head>
<body style="margin:0;padding:0;background:#FFFFFF">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFFFFF"><tr><td align="center" style="padding:24px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;font-family:Arial,Helvetica,sans-serif;color:#0B1B3F">
<tr><td style="padding:0 0 24px">
<img src="${LOGO_URL}" width="120" height="auto" alt="Framson Technologies" style="display:block;border:0;outline:none;text-decoration:none;width:120px;height:auto;font-family:Arial,Helvetica,sans-serif;font-size:18px;font-weight:bold;line-height:24px;color:#0B1B3F">
</td></tr>
<tr><td>
${p(escapeHtml(greeting))}
${para.map((s) => p(escapeHtml(s))).join("\n")}
<p style="margin:24px 0 0;font-size:16px;line-height:24px;color:#0B1B3F">${signOff.map((s, i) => (i === 0 ? `<strong>${escapeHtml(s)}</strong>` : escapeHtml(s))).join("<br>")}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:16px 0 0"><tr><td style="border-radius:8px;background:#1D4ED8">
<a href="${SITE_URL}" style="display:inline-block;padding:12px 20px;font-size:15px;font-weight:bold;color:#FFFFFF;text-decoration:none;border-radius:8px">${SITE_LABEL}</a>
</td></tr></table>
</td></tr>
</table>
</td></tr></table>
</body></html>`;

  return { subject: "We received your message | Framson Technologies", text, html };
}
