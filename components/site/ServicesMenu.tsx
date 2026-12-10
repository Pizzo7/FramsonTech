"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { services } from "@/config/services";
import { cn } from "@/lib/cn";
import { SERVICE_ICONS } from "./serviceIcons";
import { cvBuilderLink, CvPricePill } from "./cvBuilderLink";
import { navLinkClass, NavBar } from "./NavBar";

/** Feels instant, but ignores a pointer that is only flying past. */
const OPEN_DELAY = 40;
/** Time to move from the link into the card before it closes. */
const CLOSE_DELAY = 150;
/** Hovering is ignored this long after the page scrolls. */
const SCROLL_QUIET = 100;

/**
 * "Services" in the desktop header, with its dropdown.
 * Mouse or pen: opens when the pointer comes within 16px of the link and closes
 * shortly after it leaves both the link and the card.
 * Click / tap / Enter / Space toggle it; Escape closes it and returns focus;
 * arrow keys, Home and End move between the rows.
 * The card lines up with the left edge of the link and is as wide as its longest name.
 */
export function ServicesMenu({ open, setOpen, active }: { open: boolean; setOpen: (v: boolean) => void; active: boolean }) {
  const reduce = !!useReducedMotion();
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastScroll = useRef(-Infinity);
  /** Opened by hovering: the first click then keeps it open instead of closing it. */
  const byHover = useRef(false);
  /** Closed with Escape or a click while the pointer is still there: do not reopen until it leaves. */
  const dismissed = useRef(false);
  const [focusRow, setFocusRow] = useState<"first" | "last" | null>(null);

  const close = useCallback(() => {
    clearTimeout(timer.current);
    byHover.current = false;
    setFocusRow(null);
    setOpen(false);
  }, [setOpen]);

  useEffect(() => {
    const onScroll = () => {
      lastScroll.current = performance.now();
      clearTimeout(timer.current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer.current);
    };
  }, []);

  // While open: Escape and clicking elsewhere close it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      dismissed.current = true;
      close();
      trigger.current?.focus();
    };
    const onPointerDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, close]);

  const rows = () => [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];

  // Opened from the keyboard: move into the menu.
  useEffect(() => {
    if (!open || !focusRow) return;
    const all = rows();
    (focusRow === "first" ? all[0] : all.at(-1))?.focus();
  }, [open, focusRow]);

  function hoverOpen(e: React.PointerEvent) {
    if (e.pointerType === "touch" || dismissed.current) return;
    clearTimeout(timer.current); // came back in time: stay open
    if (open || performance.now() - lastScroll.current < SCROLL_QUIET) return;
    timer.current = setTimeout(() => {
      byHover.current = true;
      setOpen(true);
    }, OPEN_DELAY);
  }

  function hoverClose(e: React.PointerEvent) {
    if (e.pointerType === "touch") return;
    dismissed.current = false;
    clearTimeout(timer.current);
    if (open) timer.current = setTimeout(close, CLOSE_DELAY);
  }

  function onTriggerClick(e: React.MouseEvent) {
    clearTimeout(timer.current);
    const keyboard = e.detail === 0;
    if (open && byHover.current && !keyboard) {
      byHover.current = false; // pin it open
      return;
    }
    if (open) {
      dismissed.current = !keyboard;
      close();
    } else {
      dismissed.current = false;
      setFocusRow(keyboard ? "first" : null);
      setOpen(true);
    }
  }

  function onTriggerKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const where = e.key === "ArrowDown" ? "first" : "last";
    if (open) (where === "first" ? rows()[0] : rows().at(-1))?.focus();
    else {
      setFocusRow(where);
      setOpen(true);
    }
  }

  function onMenuKey(e: React.KeyboardEvent) {
    const all = rows();
    const i = all.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "ArrowDown" ? (i + 1) % all.length : e.key === "ArrowUp" ? (i - 1 + all.length) % all.length : e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    all[next]?.focus();
  }

  /** Moves the card left if it would pass the right edge of the screen. */
  const keepOnScreen = useCallback((card: HTMLDivElement | null) => {
    if (!card) return;
    card.style.marginLeft = "0px";
    const over = card.getBoundingClientRect().right - (document.documentElement.clientWidth - 8);
    if (over > 0) card.style.marginLeft = `${-over}px`;
  }, []);

  const rowClass =
    "group flex h-11 items-center gap-3 rounded-[10px] px-3.5 whitespace-nowrap transition-colors duration-150 hover:bg-[#F4F8FF] focus-visible:bg-[#F4F8FF] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1D4ED8]";
  const iconClass =
    "h-[18px] w-[18px] shrink-0 text-[#1D4ED8] transition-transform duration-150 group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none";
  const nameClass = "text-[15px] font-medium text-[#0B1B3F] transition-colors duration-150 group-hover:text-[#1D4ED8] group-focus-visible:text-[#1D4ED8]";
  const divider = <div role="separator" className="my-1.5 h-px bg-[#E2E8F0]" />;

  return (
    // The padding is an invisible 16px "approach" area around the link; the negative margin keeps the layout unchanged.
    <div
      ref={root}
      data-services-menu
      className="relative -m-4 p-4"
      onPointerEnter={hoverOpen}
      onPointerMove={(e) => !open && hoverOpen(e)}
      onPointerLeave={hoverClose}
      onBlur={(e) => {
        // Tabbing out of the link and its menu closes it.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-current={active ? "page" : undefined}
        onClick={onTriggerClick}
        onKeyDown={onTriggerKey}
        className={cn(navLinkClass, "cursor-pointer", open && "text-[#1D4ED8]")}
      >
        <NavBar>
          Services
        </NavBar>
        <ChevronDown aria-hidden="true" className={cn("h-4 w-4 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open && (
          // The card sits 10px under the link (the root has 16px of padding, hence -6px).
          // `before:` is an invisible bridge over that gap.
          <div
            ref={keepOnScreen}
            className="absolute top-[calc(100%-6px)] left-4 w-max max-w-[360px] min-w-[280px] before:absolute before:inset-x-0 before:-top-3 before:h-3 before:content-['']"
          >
            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: reduce ? 0.08 : 0.12 } }}
              transition={{ duration: reduce ? 0.08 : 0.16, ease: "easeOut" }}
              className="origin-top-left rounded-[14px] border border-[#E2E8F0] bg-white p-2 shadow-[0_10px_28px_rgba(11,27,63,0.10)]"
            >
              <div ref={menu} id={menuId} role="menu" aria-label="Services" onKeyDown={onMenuKey}>
                {services.map((s) => {
                  const Icon = SERVICE_ICONS[s.icon];
                  return (
                    <Link key={s.id} href={s.href} role="menuitem" tabIndex={-1} onClick={close} className={rowClass}>
                      <Icon aria-hidden="true" className={iconClass} />
                      <span className={nameClass}>{s.name}</span>
                    </Link>
                  );
                })}
                {divider}
                <Link href={cvBuilderLink.href} role="menuitem" tabIndex={-1} onClick={close} className={rowClass}>
                  <cvBuilderLink.Icon aria-hidden="true" className={iconClass} />
                  <span className={nameClass}>{cvBuilderLink.label}</span>
                  <span className="ml-auto flex">
                    <CvPricePill />
                  </span>
                </Link>
                {divider}
                <Link href="/services" role="menuitem" tabIndex={-1} onClick={close} className={cn(rowClass, "justify-between text-sm font-semibold text-[#1D4ED8]")}>
                  View all services
                  <ArrowRight aria-hidden="true" className={iconClass} />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
