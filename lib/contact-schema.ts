import * as z from "zod";
import { services } from "@/config/services";

/**
 * The contact form's rules, used by BOTH the browser and the server so they can
 * never disagree. There is no name field.
 */

/** What the service dropdown may contain. */
export const SERVICE_OPTIONS = [...services.map((s) => s.name), "CV Builder", "Other"];

export const CONTACT_MAX = { email: 120, phone: 20, message: 1000 };
const MIN_MESSAGE = 10;

/** Forgiving email check: something@something.something, with no spaces. */
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;

export const contactSchema = z.object({
  email: z
    .string({ error: "Please enter your email address" })
    .trim()
    .superRefine((v, ctx) => {
      if (!v) ctx.addIssue({ code: "custom", message: "Please enter your email address" });
      else if (v.length > CONTACT_MAX.email || !EMAIL.test(v))
        ctx.addIssue({ code: "custom", message: "Please enter a valid email address, like name@example.com" });
    }),
  // Optional, but checked once it has something in it: 7-20 digits, spaces or +.
  phone: z
    .string({ error: "Please enter a valid phone number" })
    .trim()
    .superRefine((v, ctx) => {
      if (!v) return;
      if (!/^[\d+ ]+$/.test(v)) ctx.addIssue({ code: "custom", message: "Please use only numbers, spaces and +" });
      else if (v.length > CONTACT_MAX.phone || v.replace(/\D/g, "").length < 7)
        ctx.addIssue({ code: "custom", message: "Please enter a valid phone number" });
    }),
  service: z
    .string({ error: "Please choose the service you need" })
    .refine((v) => SERVICE_OPTIONS.includes(v), "Please choose the service you need"),
  message: z
    .string({ error: "Please write a short message" })
    .trim()
    .superRefine((v, ctx) => {
      if (!v) ctx.addIssue({ code: "custom", message: "Please write a short message" });
      else if (v.length < MIN_MESSAGE) ctx.addIssue({ code: "custom", message: `Message needs at least ${MIN_MESSAGE} characters` });
      else if (v.length > CONTACT_MAX.message) ctx.addIssue({ code: "custom", message: `Message can be at most ${CONTACT_MAX.message} characters` });
    }),
});

export type ContactValues = z.input<typeof contactSchema>;
export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

/** The first problem for each field (empty object when everything is fine). */
export function contactErrors(input: unknown): ContactErrors {
  const result = contactSchema.safeParse(input);
  if (result.success) return {};
  const errors: ContactErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ContactField;
    errors[field] ??= issue.message;
  }
  return errors;
}
