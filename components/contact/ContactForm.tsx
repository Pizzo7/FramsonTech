"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Send } from "lucide-react";
import { contactInfo, contactPage } from "@/config/contact";
import { CONTACT_MAX as MAX, contactErrors, type ContactErrors, type ContactField, type ContactValues } from "@/lib/contact-schema";
import { dismissToast, showToast } from "@/lib/toast";
import { cn } from "@/lib/cn";

const ORDER: ContactField[] = ["name", "email", "phone", "service", "message"];
const EMPTY: ContactValues = { name: "", email: "", phone: "", service: "", message: "" };
/** The current time. Only used in event handlers, to time how long the form took. */
const clock = () => Date.now();

/**
 * Contact form. Sends the message to /api/contact, which emails it to the business.
 * The same rules (lib/contact-schema.ts) run here and on the server. Each field is
 * checked when it loses focus and again on submit. A hidden honeypot and a
 * "how long did it take" check catch simple bots.
 */
export function ContactForm() {
  const f = contactPage.form;
  const params = useSearchParams();
  const fromUrl = params.get("service");
  const initialService = f.services.find((s) => fromUrl && s.slugs.includes(fromUrl))?.label ?? "";

  const id = useId();
  const [values, setValues] = useState<ContactValues>({ ...EMPTY, service: initialService });
  const [trap, setTrap] = useState("");
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [errors, setErrors] = useState<ContactErrors>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const sending = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = clock();
    return dismissToast; // leaving the page closes the toast
  }, []);

  /** Update a field; once it has been checked, keep its message up to date while typing. */
  const set = (field: ContactField, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (touched[field]) setErrors((e) => ({ ...e, [field]: contactErrors(next)[field] }));
  };
  const blur = (field: ContactField) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((e) => ({ ...e, [field]: contactErrors(values)[field] }));
  };

  /** Show the problems and move to the first one. */
  function showErrors(errs: ContactErrors) {
    setErrors(errs);
    setTouched(Object.fromEntries(ORDER.map((k) => [k, true])));
    const first = ORDER.find((k) => errs[k]);
    if (!first) return false;
    const el = document.getElementById(`${id}-${first}`);
    el?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    el?.focus({ preventScroll: true });
    return true;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sending.current) return; // no double sends
    if (showErrors(contactErrors(values))) return;

    sending.current = true;
    setBusy(true);
    setFailed(false);
    dismissToast();
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, company: trap, elapsedMs: clock() - startedAt.current }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setValues(EMPTY);
        setTouched({});
        setErrors({});
        startedAt.current = clock();
        showToast({ kind: "success", title: f.successTitle, text: data.confirm ? f.successTextConfirm : f.successText });
        return;
      }
      if (data?.error?.fields && showErrors(data.error.fields)) return;
      // "Slow down" messages are worth showing as they are; anything else gets the plain one.
      fail(res.status === 429 || data?.error?.code === "too_fast" ? data.error.message : f.errorText);
    } catch {
      fail(f.errorText);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  /** Keep what they typed, and offer another go. */
  function fail(text: string) {
    setFailed(true);
    showToast({ kind: "error", text, action: { label: f.retry, onClick: () => formRef.current?.requestSubmit() } });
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
  const err = (field: ContactField) => (
    <p id={`${id}-${field}-err`} aria-live="polite" className={cn("text-sm font-medium text-[#B91C1C]", errors[field] && "mt-2")}>
      {errors[field] ?? ""}
    </p>
  );
  const textField = (field: "name" | "email" | "phone", label: React.ReactNode, type: string, autoComplete: string, help?: string) => (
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
        required={field === "email"}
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
    <form ref={formRef} onSubmit={onSubmit} noValidate className="relative space-y-6">
      {textField(
        "name",
        <>
          Your name <span className="font-normal text-muted">(optional)</span>
        </>,
        "text",
        "name",
      )}
      {textField("email", <>Email address{req}</>, "email", "email", f.emailHelp)}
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
            <Send aria-hidden="true" className="h-5 w-5" />
          )}
          {busy ? f.sending : f.submit}
        </button>
        <p className="mt-3 text-[13px] leading-normal text-muted">{f.privacy}</p>
        {failed && (
          <p className="mt-3 text-sm text-navy">
            {f.fallback}{" "}
            <a
              href={contactInfo.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm font-bold text-[#1D4ED8] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              {contactInfo.whatsapp.display}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        )}
      </div>
    </form>
  );
}
