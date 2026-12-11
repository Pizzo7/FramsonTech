import { ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { contactInfo, contactPage } from "@/config/contact";
import { autoReplyEnabled } from "@/lib/contact-limits";

/**
 * Navy "Reach us directly" panel: WhatsApp, phone and location rows, the
 * "What happens next" steps (by email), and a WhatsApp button pinned at the bottom.
 * Text colours on navy: white (17:1) and #94A3B8 (6.9:1).
 */
export function ContactPanel() {
  const p = contactPage.panel;
  // Read on the server. The confirmation step only shows when auto-reply is switched on.
  const [first, ...rest] = p.nextSteps;
  const steps = autoReplyEnabled() ? [first, p.autoReplyStep, ...rest] : p.nextSteps;
  const rows = [
    { icon: MessageCircle, label: "WhatsApp", value: contactInfo.whatsapp.display, href: contactInfo.whatsapp.href, external: true },
    { icon: Phone, label: "Phone", value: contactInfo.phone.display, href: contactInfo.phone.href, external: false },
    ...(contactInfo.email ? [{ icon: MessageCircle, label: "Email", value: contactInfo.email, href: `mailto:${contactInfo.email}`, external: false }] : []),
    { icon: MapPin, label: "Location", value: contactInfo.location, href: null, external: false },
  ];

  return (
    <div className="flex h-full flex-col bg-[#0B1B3F] p-8 text-white lg:p-12">
      <h2 className="text-[22px] leading-tight font-bold">{p.title}</h2>
      <p className="mt-2 text-base text-[#94A3B8]">{p.text}</p>

      <ul className="-mx-3 mt-6 space-y-1">
        {rows.map((r) => {
          const Icon = r.icon;
          const inner = (
            <>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10">
                <Icon aria-hidden="true" className="h-5 w-5 text-white" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] text-[#94A3B8]">{r.label}</span>
                <span className="block truncate text-[17px] font-bold text-white">{r.value}</span>
              </span>
              {r.href && <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />}
            </>
          );
          return (
            <li key={r.label}>
              {r.href ? (
                <a
                  href={r.href}
                  {...(r.external ? { target: "_blank", rel: "noopener noreferrer", "aria-label": `${r.label} ${r.value} (opens in a new tab)` } : { "aria-label": `${r.label} ${r.value}` })}
                  className="group flex items-center gap-4 rounded-xl p-3 transition-colors duration-150 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-white motion-reduce:transition-none"
                >
                  {inner}
                </a>
              ) : (
                <div className="flex items-center gap-4 p-3">{inner}</div>
              )}
            </li>
          );
        })}
        {contactInfo.hours && (
          <li className="px-3 pt-2 text-sm text-[#94A3B8]">Hours: {contactInfo.hours}</li>
        )}
      </ul>

      <div className="my-8 h-px bg-white/10" />

      <h3 className="text-sm font-bold text-white">{p.nextTitle}</h3>
      <ol className="mt-4 space-y-3">
        {steps.map((s, i) => (
          <li key={s} className="flex items-start gap-3 text-base text-[#94A3B8]">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/20 text-xs font-bold text-white">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm leading-normal text-[#94A3B8]">
        {p.nextNote}{" "}
        <a
          href={contactInfo.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm font-semibold text-white underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {p.nextNoteLink}
        </a>
        .
      </p>

      {/* Pinned to the bottom of the panel, with at least 32px above it. */}
      <div className="mt-auto pt-8">
        <a
          href={contactInfo.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${p.button} (opens in a new tab)`}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 text-base font-bold text-white transition-colors duration-150 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
        >
          <MessageCircle aria-hidden="true" className="h-5 w-5" />
          {p.button}
        </a>
      </div>
    </div>
  );
}
