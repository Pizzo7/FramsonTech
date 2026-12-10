"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown, MessageCircle, Phone } from "lucide-react";
import { services } from "@/config/services";
import { contactInfo } from "@/config/contact";
import { cn } from "@/lib/cn";
import { CtaButton } from "@/components/ui/CtaButton";
import { cvBuilderLink } from "./cvBuilderLink";

export type NavLink = { label: string; href: string };

/**
 * What is inside the phone menu, whichever side it opens from: the links
 * ("Services" opens in place), "Start a Project", WhatsApp and Call.
 */
export function MobileMenuContent({
  links,
  isActive,
  onNavigate,
}: {
  links: NavLink[];
  isActive: (href: string) => boolean;
  /** Called when any link is chosen, to close the menu. */
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const row = (active: boolean) =>
    cn(
      "relative flex h-14 w-full items-center justify-between px-4 text-lg font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1D4ED8]",
      active
        ? "text-[#1D4ED8] before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-full before:bg-[#1D4ED8] before:content-['']"
        : "text-navy",
    );
  const sub =
    "flex min-h-12 items-center gap-3 rounded-xl px-4 py-1.5 text-[15px] font-semibold text-navy hover:bg-[#F4F8FF] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1D4ED8]";
  const contact = "flex min-h-11 items-center gap-2 text-[15px] font-semibold text-navy";

  return (
    <>
      <nav aria-label="Mobile">
        <ul className="divide-y divide-[#E2E8F0]">
          {links.map((item) => {
            const active = isActive(item.href);
            if (item.href !== "/services") {
              return (
                <li key={item.href}>
                  <Link href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={row(active)}>
                    {item.label}
                    <ArrowRight aria-hidden="true" className="h-5 w-5 opacity-50" />
                  </Link>
                </li>
              );
            }
            return (
              <li key={item.href}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls="mobile-services"
                  aria-current={active ? "page" : undefined}
                  onClick={() => setExpanded((v) => !v)}
                  className={cn(row(active), "cursor-pointer")}
                >
                  {item.label}
                  <ChevronDown
                    aria-hidden="true"
                    className={cn("h-5 w-5 opacity-50 transition-transform duration-200 motion-reduce:transition-none", expanded && "rotate-180")}
                  />
                </button>
                {expanded && (
                  <ul id="mobile-services" className="pb-2">
                    {services.map((s) => (
                      <li key={s.id}>
                        <Link href={s.href} onClick={onNavigate} className={sub}>
                          {s.menuLabel ?? s.name}
                        </Link>
                      </li>
                    ))}
                    <li aria-hidden="true" className="mx-4 my-1.5 h-px bg-[#E2E8F0]" />
                    <li>
                      <Link href={cvBuilderLink.href} onClick={onNavigate} className={sub}>
                        {cvBuilderLink.label}
                      </Link>
                    </li>
                    <li>
                      <Link href="/services" onClick={onNavigate} className={cn(sub, "gap-1.5 text-[#1D4ED8]")}>
                        View all services
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </Link>
                    </li>
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <CtaButton variant="full" className="mt-4" onClick={onNavigate} />

      <div className="mt-3 flex justify-center gap-10">
        <a href={contactInfo.whatsapp.href} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={contact}>
          <MessageCircle aria-hidden="true" className="h-4 w-4 text-[#1D4ED8]" />
          WhatsApp
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href={contactInfo.phone.href} aria-label={`Call ${contactInfo.phone.display}`} onClick={onNavigate} className={contact}>
          <Phone aria-hidden="true" className="h-4 w-4 text-[#1D4ED8]" />
          Call
        </a>
      </div>
    </>
  );
}
