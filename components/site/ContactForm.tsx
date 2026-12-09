"use client";

import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { business, services } from "@/content/business";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";

const OTHER = [
  { value: "cv", label: "CV Builder help" },
  { value: "other", label: "Something else" },
];

const LIMITS = { name: 80, message: 1000 };

/**
 * Nothing is sent to our server. Submitting opens WhatsApp with the message
 * already typed, so the visitor just presses send.
 */
export function ContactForm() {
  const params = useSearchParams();
  const options = [...services.map((s) => ({ value: s.slug, label: s.shortTitle })), ...OTHER];
  const fromUrl = params.get("service");
  const initial = options.some((o) => o.value === fromUrl) ? fromUrl! : "";

  const [name, setName] = useState("");
  const [service, setService] = useState(initial);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const id = useId();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Please enter your name.";
    if (!service) next.service = "Please choose a service.";
    if (message.trim().length < 5) next.message = "Please tell us a little about what you need.";
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`${id}-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    const label = options.find((o) => o.value === service)?.label ?? service;
    const text = `Hello ${business.name},\n\nName: ${name.trim()}\nService: ${label}\n\n${message.trim()}`;
    window.open(`${business.contact.whatsapp.href}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    setSent(true);
  }

  const field =
    "mt-2 block w-full rounded-btn border border-line bg-white px-4 py-3.5 text-base text-navy placeholder:text-placeholder focus:border-brand focus:ring-1 focus:ring-brand focus:outline-none aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-500";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor={`${id}-name`} className="text-sm font-semibold text-navy">
          Your name
        </label>
        <input
          id={`${id}-name`}
          name="name"
          autoComplete="name"
          maxLength={LIMITS.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? `${id}-name-err` : undefined}
          className={field}
        />
        {errors.name && (
          <p id={`${id}-name-err`} className="mt-1.5 text-sm text-red-600">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-service`} className="text-sm font-semibold text-navy">
          Service you need
        </label>
        <select
          id={`${id}-service`}
          name="service"
          value={service}
          onChange={(e) => setService(e.target.value)}
          aria-invalid={!!errors.service}
          aria-describedby={errors.service ? `${id}-service-err` : undefined}
          className={`${field} appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233d4a6b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")] bg-[length:1.1rem] bg-[right_1rem_center] bg-no-repeat pr-10`}
        >
          <option value="" disabled>
            Choose a service
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {errors.service && (
          <p id={`${id}-service-err`} className="mt-1.5 text-sm text-red-600">
            {errors.service}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-message`} className="text-sm font-semibold text-navy">
          Message
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={5}
          maxLength={LIMITS.message}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you would like to build or fix."
          aria-invalid={!!errors.message}
          aria-describedby={`${id}-message-help${errors.message ? ` ${id}-message-err` : ""}`}
          className={`${field} resize-y`}
        />
        <p id={`${id}-message-help`} className="mt-1.5 text-xs text-muted">
          {message.length}/{LIMITS.message}
        </p>
        {errors.message && (
          <p id={`${id}-message-err`} className="mt-1 text-sm text-red-600">
            {errors.message}
          </p>
        )}
      </div>

      <button type="submit" className={buttonClass("primary", "w-full sm:w-auto")}>
        <Icon name="whatsapp" className="h-5 w-5" />
        Send on WhatsApp
      </button>
      <p className="text-sm text-muted">
        This opens WhatsApp with your message ready. We do not store anything you type here.
      </p>
      <p role="status" className="text-sm font-medium text-brand">
        {sent ? "WhatsApp has opened in a new tab. Press send there to reach us." : ""}
      </p>
    </form>
  );
}
