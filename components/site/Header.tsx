"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { headerCta, headerNav } from "@/content/business";
import { visibleProjects } from "@/data/projects";
import { Icon } from "@/components/ui/Icon";
import { Wordmark } from "./Wordmark";
import { cn } from "@/lib/cn";

/** False while the server renders and while React hydrates, true right after. */
const noopSubscribe = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

/**
 * Fixed, solid white header (64px) with a 1px bottom border.
 * Desktop: logo · centred links · one "Start a Project" button.
 * Below 1100px: logo · (button from 768px) · menu button that opens a drawer
 * which slides in from the right.
 * Links: grey text; hover turns navy and an underline slides in from the left.
 * The current page keeps its underline and has aria-current="page".
 */
export function Header() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close the mobile menu whenever the page changes.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Active for the page itself and anything nested under it (e.g. /services/web).
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  // "Work" only shows when at least one project is visible.
  const links = headerNav.filter((l) => l.href !== "/work" || visibleProjects.length > 0);

  // Drawer: Escape and outside tap close it; focus moves in and stays inside,
  // and the page behind it does not scroll.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("button, a")?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;
      const [first, last] = [items[0], items[items.length - 1]];
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!panel.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // Close the panel if the window grows to desktop size.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1100px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      {/* Dim the page behind the open mobile menu (tap it to close). */}
      <AnimatePresence>
        {open && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-[#0B1B3F]/40 min-[1100px]:hidden"
          />
        )}
      </AnimatePresence>

      <header
        ref={headerRef}
        className="header-in fixed inset-x-0 top-0 z-50 border-b border-[#E2E8F0] bg-white"
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:rounded-[4px] focus:bg-white focus:px-4 focus:py-2"
        >
          Skip to content
        </a>

        <div className="relative mx-auto flex h-[calc(var(--header-h)-1px)] max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Logo + wordmark (links home) */}
          <Wordmark className="relative z-10" />

          {/* Desktop links, centred in the header.
              `key` re-creates them right after hydration so the active link is right even on
              pages that were rendered ahead of time for another address (e.g. the 404 page). */}
          <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 min-[1100px]:block">
            <ul key={hydrated ? "client" : "server"} className="flex items-center gap-5">
              {links.map((item) => (
                <li key={item.href}>
                  <NavLink href={item.href} active={isActive(item.href)}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right side */}
          <div key={hydrated ? "client" : "server"} className="relative z-10 flex items-center gap-5">
            {/* The only button in the header (from 768px; full width in the menu on phones). */}
            <div className="hidden md:block">
              <StartButton />
            </div>

            {/* Menu button: three lines that turn into an X */}
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[#0B1B3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] min-[1100px]:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden="true" className="relative block h-3.5 w-5">
                <span
                  className={cn(
                    "absolute left-0 h-0.5 w-5 bg-current transition-all duration-200",
                    open ? "top-1.5 rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute top-1.5 left-0 h-0.5 w-5 bg-current transition-all duration-150",
                    open ? "opacity-0" : "opacity-100",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 h-0.5 w-5 bg-current transition-all duration-200",
                    open ? "top-1.5 -rotate-45" : "top-3",
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Drawer: slides in from the right. Active link gets a 3px blue bar and bold text. */}
        <AnimatePresence>
          {open && (
            <motion.div
              ref={panelRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.28 }}
              className="fixed top-0 right-0 z-50 flex h-dvh w-[min(20rem,85vw)] flex-col overflow-y-auto border-l border-[#E2E8F0] bg-white px-4 pt-3 pb-6 shadow-[-8px_0_32px_rgba(11,27,63,0.18)] min-[1100px]:hidden motion-reduce:transition-none"
            >
              <div className="flex h-[calc(var(--header-h)-1px)] shrink-0 items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    toggleRef.current?.focus();
                  }}
                  aria-label="Close menu"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] text-[#0B1B3F] hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  <Icon name="close" className="h-5 w-5" />
                </button>
              </div>
              <nav aria-label="Mobile" className="mt-2">
                <ul className="flex flex-col">
                  {links.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between border-l-[3px] px-4 py-3.5 text-lg transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1D4ED8]",
                            active
                              ? "border-[#1D4ED8] font-bold text-[#0B1B3F]"
                              : "border-transparent font-medium text-[#475569] hover:text-[#0B1B3F]",
                          )}
                        >
                          {item.label}
                          <Icon name="arrow" className="h-5 w-5 opacity-40" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-4">
                  <StartButton full onNavigate={() => setOpen(false)} />
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

/**
 * Text link with a 2px blue (#1D4ED8) underline 6px below the text. It slides in from the left
 * on hover (200ms) and is always shown on the current page (aria-current="page").
 * The link has no side padding, so the underline is exactly as wide as the text.
 */
function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="group relative inline-flex items-center gap-1.5 rounded-[2px] py-1 text-sm tracking-wide whitespace-nowrap text-[#475569] transition-colors duration-75 hover:text-[#0B1B3F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] aria-[current=page]:text-[#0B1B3F]"
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[calc(100%+2px)] left-0 h-[2px] w-full origin-left scale-x-0 bg-[#1D4ED8] transition-transform duration-200 ease-out group-hover:scale-x-100 group-aria-[current=page]:scale-x-100"
      />
    </Link>
  );
}

/** "Start a Project": solid navy, white text, arrow, 44px high, 10px corners. Links to /contact. */
function StartButton({ full = false, onNavigate }: { full?: boolean; onNavigate?: () => void }) {
  return (
    <Link
      href={headerCta.href}
      onClick={onNavigate}
      className={cn(
        "group inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#0B1B3F] px-5 text-sm font-semibold whitespace-nowrap text-white transition-colors duration-200 hover:bg-[#16294f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]",
        full && "flex w-full text-base",
      )}
    >
      {headerCta.label}
      <Icon name="arrow" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
    </Link>
  );
}
