"use client";

import { useSearchParams } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { contactInfo, contactPage } from "@/config/contact";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const MAX = { email: 120, phone: 20, message: 1000 };
const MIN_MESSAGE = 10;

type Field = "email" | "phone" | "service" | "message";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

/** Forgiving email check: something@something.something, with no spaces. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/** One rule per field, so blur and submit always say the same thing. */
function validate(v: Values): Errors {
  const e: Errors = {};

  const email = v.email.trim();
  if (!email) e.email = "Please enter your email address";
  else if (!EMAIL.test(email)) e.email = "Please enter a valid email address, like name@example.com";

  // Optional, but checked once it has something in it.
  const phone = v.phone.trim();
  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (!/^[\d\s()+-]+$/.test(phone)) e.phone = "Please use only numbers, spaces and + ( ) -";
    else if (digits.length < 9 || digits.length > 15) e.phone = "Please enter a valid phone number";
  }

  if (!v.service) e.service = "Please choose the service you need";

  const len = v.message.trim().length;
  if (len === 0) e.message = "Please write a short message";
  else if (len < MIN_MESSAGE) e.message = `Message needs at least ${MIN_MESSAGE} characters`;

  return e;
}

const ORDER: Field[] = ["email", "phone", "service", "message"];

/**
 * Contact form. Nothing is sent to our server, stored or logged: submitting
 * opens WhatsApp in a new tab with the message ready, then shows a success panel.
 * Each field is checked when it loses focus and again on submit; on submit the
 * first problem is scrolled into view and focused. Includes a hidden honeypot.
 */
export function ContactForm() {
  const f = contactPage.form;
  const params = useSearchParams();
  const fromUrl = params.get("service");
  const initialService = f.services.find((s) => fromUrl && s.slugs.includes(fromUrl))?.label ?? "";

  const id = useId();
  const [values, setValues] = useState<Values>({ email: "", phone: "", service: initialService, message: "" });
  const [trap, setTrap] = useState("");
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [doneUrl, setDoneUrl] = useState<string | null>(null);
  const successRef = useRef<HTMLDivElement>(null);

  /** Update a field; once it has been checked, keep its message up to date while typing. */
  const set = (field: Field, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (touched[field]) setErrors((e) => ({ ...e, [field]: validate(next)[field] }));
  };
  const blur = (field: Field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((e) => ({ ...e, [field]: validate(values)[field] }));
  };

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const errs = validate(values);
    setErrors(errs);
    setTouched(Object.fromEntries(ORDER.map((k) => [k, true])));
    const first = ORDER.find((k) => errs[k]);
    if (first) {
      const el = document.getElementById(`${id}-${first}`);
      el?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      el?.focus({ preventScroll: true });
      return;
    }
    if (trap) return; // honeypot filled: quietly do nothing

    const { email, phone, service, message } = values;
    const text =
      `Hello Framson, I need ${service}. ${message.trim()}` +
      ` Email: ${email.trim()}` +
      (phone.trim() ? ` Phone: ${phone.trim()}` : "");
    const url = `${contactInfo.whatsapp.href}?text=${encodeURIComponent(text)}`;
    setBusy(true);
    // Must open during the click itself, or the browser may block the new tab.
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => {
      setBusy(false);
      setDoneUrl(url);
      requestAnimationFrame(() => successRef.current?.focus());
    }, 400);
  }

  function reset() {
    setValues({ email: "", phone: "", service: "", message: "" });
    setTouched({});
    setErrors({});
    setDoneUrl(null);
    requestAnimationFrame(() => document.getElementById(`${id}-email`)?.focus());
  }

  if (doneUrl) {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="flex flex-col items-center py-8 text-center outline-none">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#15803D] text-white">
          <Check aria-hidden="true" className="h-8 w-8" strokeWidth={3} />
        </span>
        <h3 className="mt-6 text-[22px] font-bold text-navy">{f.success.title}</h3>
        <p className="mt-2 max-w-sm text-base leading-[1.6] text-muted">{f.success.text}</p>
        <a
          href={doneUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 text-base font-bold text-white transition-colors duration-150 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] motion-reduce:transition-none"
        >
          <Icon name="whatsapp" className="h-5 w-5" />
          {f.success.again}
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <button
          type="button"
          onClick={reset}
          className="mt-4 min-h-11 cursor-pointer rounded-sm px-2 text-sm font-semibold text-[#1D4ED8] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        >
          {f.success.another}
        </button>
      </div>
    );
  }

  const box = (bad: boolean) =>
    cn(
      "mt-2 block w-full scroll-mt-[var(--header-h)] rounded-xl border bg-white px-4 text-base text-navy placeholder:text-placeholder transition-[border-color,box-shadow] duration-150 outline-none focus:ring-[3px] motion-reduce:transition-none",
      // Errors stay red even while the field has focus.
      bad ? "border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/15" : "border-[#CBD5E1] focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15",
    );
  const labelCls = "block text-sm font-semibold text-navy";
  const req = (
    <>
      <span aria-hidden="true" className="text-[#B91C1C]"> *</span>
      <span className="sr-only"> (required)</span>
    </>
  );
  const err = (field: Field) => (
    <p id={`${id}-${field}-err`} aria-live="polite" className={cn("text-sm font-medium text-[#B91C1C]", errors[field] && "mt-2")}>
      {errors[field] ?? ""}
    </p>
  );
  const textField = (field: "email" | "phone", label: React.ReactNode, type: string, autoComplete: string, help?: string) => (
    <div>
      <label htmlFor={`${id}-${field}`} className={labelCls}>
        {label}
      </label>
      <input
        id={`${id}-${field}`}
        name={field}
        type={type}
        inputMode={field === "phone" ? "tel" : field === "email" ? "email" : undefined}
        autoComplete={autoComplete}
        maxLength={MAX[field]}
        required={field !== "phone"}
        value={values[field]}
        onChange={(e) => set(field, e.target.value)}
        onBlur={() => blur(field)}
        aria-invalid={!!errors[field]}
        aria-describedby={help ? `${id}-${field}-err ${id}-${field}-help` : `${id}-${field}-err`}
        className={cn(box(!!errors[field]), "h-12")}
      />
      {help && !errors[field] && (
        <p id={`${id}-${field}-help`} className="mt-2 text-sm text-muted">
          {help}
        </p>
      )}
      {err(field)}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-6">
      {textField("email", <>Email address{req}</>, "email", "email", "We reply here or on WhatsApp.")}
      {textField(
        "phone",
        <>
          Phone number <span className="font-normal text-muted">(optional)</span>
        </>,
        "tel",
        "tel",
        "So we can call if you prefer.",
      )}

      {/* Service: a normal dropdown, so it behaves the same on every phone. */}
      <div>
        <label htmlFor={`${id}-service`} className={labelCls}>
          Service you need{req}
        </label>
        <div className="relative">
          <select
            id={`${id}-service`}
            name="service"
            required
            value={values.service}
            onChange={(e) => set("service", e.target.value)}
            onBlur={() => blur("service")}
            aria-invalid={!!errors.service}
            aria-describedby={`${id}-service-err`}
            className={cn(box(!!errors.service), "h-12 cursor-pointer appearance-none pr-11", !values.service && "text-placeholder")}
          >
            <option value="">Choose a service</option>
            {f.services.map((s) => (
              <option key={s.label} value={s.label} className="text-navy">
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-muted" />
        </div>
        {err("service")}
      </div>

      {/* Message */}
      <div>
        <label htmlFor={`${id}-message`} className={labelCls}>
          Message{req}
        </label>
        <div className="relative">
          <textarea
            id={`${id}-message`}
            name="message"
            rows={5}
            maxLength={MAX.message}
            required
            value={values.message}
            onChange={(e) => set("message", e.target.value)}
            onBlur={() => blur("message")}
            aria-invalid={!!errors.message}
            aria-describedby={`${id}-message-err ${id}-message-count`}
            className={cn(box(!!errors.message), "resize-y py-3 pb-8 leading-[1.6]")}
          />
          <span id={`${id}-message-count`} aria-hidden="true" className="pointer-events-none absolute right-4 bottom-3 text-xs text-muted tabular-nums">
            {values.message.length}/{MAX.message}
          </span>
        </div>
        {err("message")}
      </div>

      {/* Honeypot: hidden from people and screen readers; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </div>

      <div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 text-base font-bold text-white transition-colors duration-150 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] disabled:cursor-wait disabled:opacity-80 motion-reduce:transition-none"
        >
          {busy ? (
            <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" />
          ) : (
            <Icon name="whatsapp" className="h-5 w-5" />
          )}
          {busy ? "Opening WhatsApp…" : f.submit}
        </button>
        <p className="mt-3 text-[13px] leading-normal text-muted">{f.privacy}</p>
      </div>
    </form>
  );
}
