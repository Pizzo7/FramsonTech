"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from "motion/react";
import { ArrowRight, ChevronDown, Menu, MessageCircle, Phone, X } from "lucide-react";
import { services } from "@/config/services";
import { contactInfo } from "@/config/contact";
import { cn } from "@/lib/cn";
import { CtaButton } from "@/components/ui/CtaButton";
import { SERVICE_ICONS } from "./serviceIcons";
import { cvBuilderLink, CvPricePill } from "./cvBuilderLink";

/** Drag the sheet down this far (px), or flick it, to close it. */
const CLOSE_DISTANCE = 100;
const CLOSE_VELOCITY = 400;

/** Form fields that bring up the on-screen keyboard (or a picker). */
const TEXT_FIELDS =
  'input:not([type="checkbox"],[type="radio"],[type="button"],[type="submit"],[type="reset"],[type="range"],[type="file"],[type="color"]), textarea, select, [contenteditable="true"]';

const subscribeFocus = (onChange: () => void) => {
  document.addEventListener("focusin", onChange);
  document.addEventListener("focusout", onChange);
  return () => {
    document.removeEventListener("focusin", onChange);
    document.removeEventListener("focusout", onChange);
  };
};
/** True while someone is typing in a form. */
const useTyping = () =>
  useSyncExternalStore(
    subscribeFocus,
    () => !!document.activeElement?.matches(TEXT_FIELDS),
    () => false,
  );

type NavLink = { label: string; href: string };

/**
 * Phone and tablet menu (below 1024px): a floating "Menu" button at the bottom-left
 * and the bottom sheet it opens. The hamburger in the header opens the same sheet.
 */
export function MobileMenu({
  open,
  onOpen,
  onClose,
  links,
  isActive,
}: {
  open: boolean;
  onOpen: (opener: HTMLElement) => void;
  onClose: () => void;
  links: NavLink[];
  isActive: (href: string) => boolean;
}) {
  const reduce = !!useReducedMotion();
  const typing = useTyping();
  const drag = useDragControls();
  const sheetRef = useRef<HTMLDivElement>(null);
  const hidden = open || typing;

  // While open: lock the page, hide the floating buttons, keep focus inside, Escape closes.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = [root.style.overflow, document.body.style.overflow];
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    root.dataset.menuOpen = "true";
    // Focus the sheet itself: screen readers announce it, and no button looks pre-selected.
    sheetRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !sheetRef.current) return;
      const items = [...sheetRef.current.querySelectorAll<HTMLElement>("a[href], button")].filter((el) => el.getClientRects().length > 0);
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === -1 || i === items.length - 1 ? 0 : i + 1;
      e.preventDefault();
      items[next].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      [root.style.overflow, document.body.style.overflow] = previous;
      delete root.dataset.menuOpen;
    };
  }, [open, onClose]);

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.y > CLOSE_DISTANCE || (info.velocity.y > CLOSE_VELOCITY && info.offset.y > 20)) onClose();
  }

  return (
    <>
      {/* `menu-fab` is also hidden while a popup is open (globals.css). */}
      <button
        type="button"
        onClick={(e) => onOpen(e.currentTarget)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "mobile-menu" : undefined}
        data-menu-fab
        className={cn(
          "menu-fab floating-action fixed bottom-[calc(16px+env(safe-area-inset-bottom,0px))] left-4 z-30 flex h-12 cursor-pointer items-center gap-2 rounded-full bg-navy px-[18px] text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(11,27,63,0.25)] duration-[180ms] ease-out lg:hidden",
          // Visibility is only delayed on the way out, so the button can take focus as soon as it returns.
          hidden
            ? "invisible translate-y-3 opacity-0 transition-[opacity,translate,visibility] motion-reduce:translate-y-0"
            : "visible translate-y-0 opacity-100 transition-[opacity,translate]",
        )}
      >
        <Menu aria-hidden="true" className="h-5 w-5" />
        Menu
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            aria-hidden="true"
            data-overlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] touch-none bg-[#0B1B3F]/50 lg:hidden"
          />
        )}
        {open && (
          <motion.div
            key="sheet"
            ref={sheetRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={reduce ? { duration: 0.15 } : { type: "spring", duration: 0.28, bounce: 0.12 }}
            drag="y"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 1 }}
            onDragEnd={onDragEnd}
            className="fixed inset-x-0 bottom-0 z-[60] flex max-h-[80dvh] w-full flex-col rounded-t-3xl outline-none border-t border-[#E2E8F0] bg-white shadow-[0_-12px_40px_rgba(11,27,63,0.18)] lg:hidden"
          >
            <div className="relative h-14 shrink-0">
              {/* Only this strip starts a drag, so the list below can still scroll. */}
              <div data-handle onPointerDown={(e) => drag.start(e)} className="absolute inset-0 flex cursor-grab touch-none justify-center pt-3">
                <span aria-hidden="true" className="h-1 w-10 rounded-full bg-[#CBD5E1]" />
              </div>
              <button
                type="button"
                onClick={onClose}
                className="absolute top-1.5 right-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-navy hover:bg-[#F4F8FF]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
                <span className="sr-only">Close</span>
              </button>
            </div>

            <div data-sheet-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(16px+env(safe-area-inset-bottom,0px))]">
              <Links links={links} isActive={isActive} onNavigate={onClose} />
              <CtaButton variant="full" className="mt-4" onClick={onClose} />
              <div className="mt-3 flex justify-center gap-10">
                <a
                  href={contactInfo.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="flex min-h-11 items-center gap-2 text-[15px] font-semibold text-navy"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4 text-[#1D4ED8]" />
                  WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <a
                  href={contactInfo.phone.href}
                  aria-label={`Call ${contactInfo.phone.display}`}
                  onClick={onClose}
                  className="flex min-h-11 items-center gap-2 text-[15px] font-semibold text-navy"
                >
                  <Phone aria-hidden="true" className="h-4 w-4 text-[#1D4ED8]" />
                  Call
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** The menu rows. "Services" opens in place to show the services and the CV Builder. */
function Links({ links, isActive, onNavigate }: { links: NavLink[]; isActive: (href: string) => boolean; onNavigate: () => void }) {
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
  const icon = "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F4F8FF] text-[#1D4ED8]";

  return (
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
                  {services.map((s) => {
                    const Icon = SERVICE_ICONS[s.icon];
                    return (
                      <li key={s.id}>
                        <Link href={s.href} onClick={onNavigate} className={sub}>
                          <span className={icon}>
                            <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
                          </span>
                          {s.name}
                        </Link>
                      </li>
                    );
                  })}
                  <li aria-hidden="true" className="mx-4 my-1.5 h-px bg-[#E2E8F0]" />
                  <li>
                    <Link href={cvBuilderLink.href} onClick={onNavigate} className={sub}>
                      <span className={icon}>
                        <cvBuilderLink.Icon aria-hidden="true" className="h-[18px] w-[18px]" />
                      </span>
                      {cvBuilderLink.label}
                      <span className="ml-auto flex">
                        <CvPricePill />
                      </span>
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
  );
}
