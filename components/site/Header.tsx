"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { business, headerNav, home } from "@/content/business";
import { Icon } from "@/components/ui/Icon";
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
 * Desktop (1024px and up): logo · centred links · "Build your CV" + "Let's Build Together".
 * Below 1024px: logo · (button from 768px) · menu button that opens a panel.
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
  const cv = home.secondaryCta;

  // Mobile menu: Escape and outside tap close it; focus moves into the panel.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // Close the panel if the window grows to desktop size.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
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
            className="fixed inset-0 z-40 bg-[#0B1B3F]/30 lg:hidden"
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
          {/* Logo */}
          <Link href="/" className="relative z-10 flex shrink-0 items-center gap-2.5 rounded-[4px]" aria-label={`${business.name}, home`}>
            <Image src="/brand/logo/framson-mark.svg" alt="" width={34} height={33} priority unoptimized className="h-8 w-auto" />
            <span className="text-[1.02rem] leading-none font-bold tracking-tight whitespace-nowrap">
              <span className="text-[#0B1B3F]">Framson</span> <span className="text-[#1D4ED8]">Technologies</span>
            </span>
          </Link>

          {/* Desktop links, centred in the header.
              `key` re-creates them right after hydration so the active link is right even on
              pages that were rendered ahead of time for another address (e.g. the 404 page). */}
          <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 lg:block">
            <ul key={hydrated ? "client" : "server"} className="flex items-center gap-5">
              {headerNav.map((item) => (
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
            {/* The only button in the header: Build your CV (from 768px; in the menu on phones). */}
            <div className="hidden md:block">
              <CvButton href={cv.href} label={cv.label} active={isActive(cv.href)} />
            </div>

            {/* Menu button: three lines that turn into an X */}
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[#0B1B3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] lg:hidden"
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

        {/* Mobile panel: active link has a 3px blue bar on the left and bold text. */}
        <AnimatePresence>
          {open && (
            <motion.div
              ref={panelRef}
              id="mobile-menu"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="max-h-[calc(100dvh-var(--header-h))] overflow-y-auto border-t border-[#E2E8F0] bg-white px-4 pt-3 pb-5 lg:hidden"
            >
              <nav aria-label="Mobile">
                <ul className="flex flex-col">
                  {headerNav.map((item) => {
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
                  <CvButton href={cv.href} label={cv.label} active={isActive(cv.href)} full onNavigate={() => setOpen(false)} />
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

/**
 * Solid blue "Build your CV" button with a file icon; the arrow nudges right on hover.
 * On the CV Builder page it gets aria-current="page" and a light blue ring.
 */
function CvButton({
  href,
  label,
  active,
  full = false,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  full?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-btn bg-[#1D4ED8] font-semibold whitespace-nowrap text-white transition-colors duration-200 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] aria-[current=page]:ring-4 aria-[current=page]:ring-[#DBEAFE]",
        full ? "flex min-h-12 w-full px-5 text-base" : "h-10 px-4 text-sm",
      )}
    >
      <Icon name="file" className="h-4 w-4" />
      {label}
      <Icon name="arrow" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
    </Link>
  );
}
