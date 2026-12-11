import * as z from "zod";
import { services } from "@/config/services";
import { isDisposableEmail } from "@/lib/disposable-domains";

/**
 * The contact form's rules, used by BOTH the browser and the server so they can
 * never disagree. The name is optional.
 */

/** What the service dropdown may contain. */
export const SERVICE_OPTIONS = [...services.map((s) => s.name), "CV Builder", "Other"];

export const CONTACT_MAX = { name: 60, email: 120, phone: 20, message: 1000, links: 2 };
const MIN_MESSAGE = 10;

/** Quick shape check (no spaces or quotes), then zod's stricter email format. */
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;
const isEmail = (v: string) => EMAIL.test(v) && z.email().safeParse(v).success;
/** Web links in a message: http(s)://... or www.... */
const LINKS = /\b(?:https?:\/\/|www\.)\S+/gi;
export const countLinks = (v: string) => v.match(LINKS)?.length ?? 0;

/**
 * Name: letters of any language, spaces, hyphens, apostrophes and full stops only.
 * No digits, "@", line breaks or links, so it cannot carry spam into our emails.
 */
const NAME = /^[\p{L}\p{M}][\p{L}\p{M} '’.-]*$/u;
export const isValidName = (v: string) => v.length <= CONTACT_MAX.name && NAME.test(v) && !/https?|www/i.test(v);
const NAME_ERROR = "Please use letters only for your name.";

export const contactSchema = z.object({
  // Optional: empty (or missing, from older pages) is fine.
  name: z
    .string({ error: NAME_ERROR })
    .trim()
    .default("")
    .refine((v) => !v || isValidName(v), NAME_ERROR),
  email: z
    .string({ error: "Please enter your email address" })
    .trim()
    .superRefine((v, ctx) => {
      if (!v) ctx.addIssue({ code: "custom", message: "Please enter your email address" });
      else if (v.length > CONTACT_MAX.email || !isEmail(v))
        ctx.addIssue({ code: "custom", message: "Please enter a valid email address, like name@gmail.com" });
      else if (isDisposableEmail(v))
        ctx.addIssue({ code: "custom", message: "Please use an email address you check, not a temporary one" });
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
      else if (countLinks(v) > CONTACT_MAX.links) ctx.addIssue({ code: "custom", message: `Please include no more than ${CONTACT_MAX.links} links` });
    }),
});

/** What the form holds: every field, name included (it may be empty). */
export type ContactValues = Required<z.input<typeof contactSchema>>;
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
