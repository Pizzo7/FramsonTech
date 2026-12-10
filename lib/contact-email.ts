import "server-only";
import type { z } from "zod";
import type { contactSchema } from "@/lib/contact-schema";
import { business } from "@/content/business";

type Enquiry = z.output<typeof contactSchema>;

/** Make user text safe to put inside HTML. */
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The email that comes to the business. */
export function enquiryEmail(e: Enquiry, sentAt: Date) {
  const when = `${new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Accra" }).format(sentAt)} (Ghana time)`;
  const rows: [string, string][] = [
    ["Email", e.email],
    ...(e.phone ? ([["Phone", e.phone]] as [string, string][]) : []),
    ["Service", e.service],
    ["Sent", when],
  ];
  return {
    subject: `New enquiry: ${e.service}`,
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

/** Optional confirmation to the visitor. Plain text; it never repeats what they typed. */
export const autoReplyEmail = () => ({
  subject: "We received your message",
  text: `Hello,\n\nThank you. We got your message and we will reply by email.\n\n${business.name}\n`,
});
