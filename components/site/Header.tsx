"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { business, headerNav } from "@/content/business";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const CV_HREF = "/cv-builder";

/**
 * Solid white header with a bottom border.
 * Desktop (900px and up): logo · links · CV Builder button.
 * Mobile (below 900px): logo · menu button that opens a panel.
 */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close the mobile menu whenever the page changes.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const cvActive = pathname.startsWith(CV_HREF);

  // A soft shadow appears once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    const mq = window.matchMedia("(min-width: 900px)");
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
            className="fixed inset-0 z-40 bg-navy/30 min-[900px]:hidden"
          />
        )}
      </AnimatePresence>

      <header
        ref={headerRef}
        className={cn(
          "header-in fixed inset-x-0 top-0 z-50 border-b border-line bg-white transition-shadow duration-200",
          scrolled && "shadow-soft",
        )}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:rounded-btn focus:bg-white focus:px-4 focus:py-2 focus:shadow-soft"
        >
          Skip to content
        </a>

        <div className="mx-auto flex h-[71px] max-w-[1240px] items-center justify-between gap-3 px-5">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-btn" aria-label={`${business.name}, home`}>
            <Image src="/brand/logo/framson-mark.svg" alt="" width={34} height={33} priority unoptimized className="h-8 w-auto" />
            <span className="text-[1.02rem] leading-none font-bold tracking-tight whitespace-nowrap">
              <span className="text-navy">Framson</span> <span className="text-brand">Technologies</span>
            </span>
          </Link>

          {/* Desktop links */}
          <nav aria-label="Main" className="hidden min-[900px]:block">
            <ul className="flex items-center gap-1">
              {headerNav.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center rounded-btn px-4 text-[0.95rem] font-medium transition-colors duration-150",
                        active ? "bg-brand-tint text-brand" : "text-muted hover:bg-surface hover:text-navy",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Desktop CV Builder button */}
          <div className="hidden min-[900px]:flex">
            <CvButton active={cvActive} />
          </div>

          {/* Mobile menu button: three lines that turn into an X */}
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-btn border border-line text-navy transition-colors hover:bg-surface min-[900px]:hidden"
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden="true" className="relative block h-3.5 w-5">
              <span
                className={cn(
                  "absolute left-0 h-0.5 w-5 rounded-full bg-current transition-all duration-200",
                  open ? "top-1.5 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute top-1.5 left-0 h-0.5 w-5 rounded-full bg-current transition-all duration-150",
                  open ? "opacity-0" : "opacity-100",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 h-0.5 w-5 rounded-full bg-current transition-all duration-200",
                  open ? "top-1.5 -rotate-45" : "top-3",
                )}
              />
            </span>
          </button>
        </div>

        {/* Mobile panel */}
        <AnimatePresence>
          {open && (
            <motion.div
              ref={panelRef}
              id="mobile-menu"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-white px-4 pt-3 pb-5 min-[900px]:hidden"
            >
              <nav aria-label="Mobile">
                <ul className="flex flex-col gap-1">
                  {headerNav.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between rounded-btn px-4 py-3.5 text-xl font-semibold transition-colors",
                            active ? "bg-brand-tint text-brand" : "text-navy hover:bg-surface",
                          )}
                        >
                          {item.label}
                          <Icon name="arrow" className="h-5 w-5 opacity-40" />
                        </Link>
                      </li>
                    );
                  })}
                  <li className="mt-3">
                    <CvButton active={cvActive} full onNavigate={() => setOpen(false)} />
                  </li>
                </ul>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

/** Solid navy CV Builder button with a small hover lift; the arrow nudges right. */
function CvButton({ active, full = false, onNavigate }: { active: boolean; full?: boolean; onNavigate?: () => void }) {
  return (
    <Link
      href={CV_HREF}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-btn bg-navy font-semibold whitespace-nowrap text-white transition duration-150 hover:-translate-y-px hover:bg-navy-hover",
        full ? "flex min-h-13 w-full text-lg" : "h-11 px-5 text-[0.92rem]",
        active && "outline-2 outline-offset-2 outline-navy/25",
      )}
    >
      <Icon name="file" className="h-[1.1em] w-[1.1em]" />
      CV Builder
      <Icon name="arrow" className="h-[1em] w-[1em] transition-transform duration-150 group-hover:translate-x-0.5" />
    </Link>
  );
}
