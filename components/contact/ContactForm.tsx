"use client";

import { useSearchParams } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Check } from "lucide-react";
import { contactInfo, contactPage } from "@/config/contact";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const MAX = { name: 80, phone: 20, message: 1000 };
const MIN_MESSAGE = 10;

type Field = "name" | "service" | "message";
type Errors = Partial<Record<Field, string>>;

function validate(v: { name: string; service: string; message: string }): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Please enter your name";
  if (!v.service) e.service = "Please choose the service you need";
  const len = v.message.trim().length;
  if (len === 0) e.message = "Please write a short message";
  else if (len < MIN_MESSAGE) e.message = `Message needs at least ${MIN_MESSAGE} characters`;
  return e;
}

/**
 * Contact form. Nothing is sent to our server, stored or logged: submitting
 * opens WhatsApp in a new tab with the message ready, then shows a success panel.
 * Validation runs when a field loses focus and on submit; on submit the first
 * invalid field is scrolled into view and focused. Includes a hidden honeypot.
 */
export function ContactForm() {
  const f = contactPage.form;
  const params = useSearchParams();
  const fromUrl = params.get("service");
  const initialService = f.services.find((s) => fromUrl && s.slugs.includes(fromUrl))?.label ?? "";

  const id = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(initialService);
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState("");
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [doneUrl, setDoneUrl] = useState<string | null>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const values = { name, service, message };
  const blur = (field: Field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((e) => ({ ...e, [field]: validate(values)[field] }));
  };
  // After a field has been checked once, keep its message up to date while typing.
  const recheck = (field: Field, next: typeof values) => {
    if (touched[field]) setErrors((e) => ({ ...e, [field]: validate(next)[field] }));
  };

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, service: true, message: true });
    const first = (["name", "service", "message"] as Field[]).find((k) => errs[k]);
    if (first) {
      const el = document.getElementById(`${id}-${first}`);
      el?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      (first === "service" ? (el?.querySelector("input:checked, input") as HTMLElement | null) : el)?.focus({ preventScroll: true });
      return;
    }
    if (trap) return; // honeypot filled: quietly do nothing

    const text =
      `Hello Framson, my name is ${name.trim()}. I need ${service}. ${message.trim()}` + (phone.trim() ? ` Phone: ${phone.trim()}` : "");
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
    setName("");
    setPhone("");
    setService("");
    setMessage("");
    setTouched({});
    setErrors({});
    setDoneUrl(null);
    requestAnimationFrame(() => document.getElementById(`${id}-name`)?.focus());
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

  const input = (bad: boolean) =>
    cn(
      "mt-2 block w-full scroll-mt-[var(--header-h)] rounded-xl border bg-white px-4 text-base text-navy placeholder:text-placeholder transition-[border-color,box-shadow] duration-150 outline-none focus:ring-[3px] motion-reduce:transition-none",
      // Errors stay red even while the field has focus.
      bad ? "border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/15" : "border-[#CBD5E1] focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15",
    );
  const label = "block text-sm font-semibold text-navy";
  const req = (
    <>
      <span aria-hidden="true" className="text-[#B91C1C]">
        {" "}
        *
      </span>
      <span className="sr-only"> (required)</span>
    </>
  );
  const err = (field: Field) => (
    <p id={`${id}-${field}-err`} aria-live="polite" className={cn("text-sm font-medium text-[#B91C1C]", errors[field] && "mt-2")}>
      {errors[field] ?? ""}
    </p>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-6">
      {/* Name */}
      <div>
        <label htmlFor={`${id}-name`} className={label}>
          Your name{req}
        </label>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          autoComplete="name"
          maxLength={MAX.name}
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            recheck("name", { ...values, name: e.target.value });
          }}
          onBlur={() => blur("name")}
          aria-invalid={!!errors.name}
          aria-describedby={`${id}-name-err`}
          className={cn(input(!!errors.name), "h-12")}
        />
        {err("name")}
      </div>

      {/* Phone (optional) */}
      <div>
        <label htmlFor={`${id}-phone`} className={label}>
          Phone number <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={MAX.phone}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-describedby={`${id}-phone-help`}
          className={cn(input(false), "h-12")}
        />
        <p id={`${id}-phone-help`} className="mt-2 text-sm text-muted">
          So we can call if you prefer.
        </p>
      </div>

      {/* Service chips (radio group) */}
      <fieldset
        id={`${id}-service`}
        aria-describedby={`${id}-service-err`}
        aria-invalid={!!errors.service}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && blur("service")}
        className="scroll-mt-[var(--header-h)]"
      >
        <legend className={label}>Service you need{req}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {f.services.map((s) => {
            const on = service === s.label;
            return (
              <label
                key={s.label}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[15px] font-semibold transition-colors duration-150 select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#1D4ED8] motion-reduce:transition-none",
                  on ? "border-navy bg-navy text-white" : errors.service ? "border-[#B91C1C] bg-white text-navy hover:border-navy" : "border-[#CBD5E1] bg-white text-navy hover:border-navy",
                )}
              >
                <input
                  type="radio"
                  name="service"
                  value={s.label}
                  checked={on}
                  onChange={() => {
                    setService(s.label);
                    recheck("service", { ...values, service: s.label });
                  }}
                  className="sr-only"
                />
                {on && <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} />}
                {s.label}
              </label>
            );
          })}
        </div>
        {err("service")}
      </fieldset>

      {/* Message */}
      <div>
        <label htmlFor={`${id}-message`} className={label}>
          Message{req}
        </label>
        <div className="relative">
          <textarea
            id={`${id}-message`}
            name="message"
            rows={5}
            maxLength={MAX.message}
            required
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              recheck("message", { ...values, message: e.target.value });
            }}
            onBlur={() => blur("message")}
            aria-invalid={!!errors.message}
            aria-describedby={`${id}-message-err ${id}-message-count`}
            className={cn(input(!!errors.message), "resize-y py-3 pb-8 leading-[1.6]")}
          />
          <span id={`${id}-message-count`} aria-hidden="true" className="pointer-events-none absolute right-4 bottom-3 text-xs text-muted tabular-nums">
            {message.length}/{MAX.message}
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
