"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, ChevronDown, MessageCircle, Phone } from "lucide-react";
import { headerNav, visibleProducts } from "@/content/business";
import { visibleProjects } from "@/data/projects";
import { services } from "@/config/services";
import { contactInfo } from "@/config/contact";
import { cn } from "@/lib/cn";
import { CtaButton } from "@/components/ui/CtaButton";
import { Wordmark } from "./Wordmark";
import { ServicesMenu } from "./ServicesMenu";
import { NavBar, navLinkClass } from "./NavBar";
import { SERVICE_ICONS } from "./serviceIcons";
import { cvBuilderLink, CvPricePill } from "./cvBuilderLink";

/** False while the server renders and while React hydrates, true right after. */
const noopSubscribe = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

/** True once the page is scrolled more than 20px. */
const subscribeScroll = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};
const useScrolled = () =>
  useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 20,
    () => false,
  );

/**
 * Floating rounded navigation bar.
 * From 1024px: logo | links (Services has a dropdown) · "Start a Project".
 * The bar gets a little shorter once you scroll (not with reduced motion).
 * Below 1024px: logo and a round menu button that opens a sheet under the bar.
 */
export function Header() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false); // phone menu
  const [servicesOpen, setServicesOpen] = useState(false); // desktop dropdown
  const [lastPath, setLastPath] = useState(pathname);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Close both menus whenever the page changes.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setServicesOpen(false);
  }

  // Active for the page itself and anything nested under it (e.g. /services/web).
  const isUnder = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  // The CV Builder sits inside the Services menu, so "Services" is active there too.
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : isUnder(href) || (href === "/services" && isUnder(cvBuilderLink.href));
  // "Work" needs a visible project, "Pricing" needs a product with a price.
  const links = headerNav.filter(
    (l) => (l.href !== "/work" || visibleProjects.length > 0) && (l.href !== "/pricing" || visibleProducts.length > 0),
  );

  const closeMenu = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Phone menu: lock the page, hide the floating buttons, keep focus inside, Escape closes.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.dataset.menuOpen = "true";
    sheetRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return closeMenu();
      if (e.key !== "Tab" || !sheetRef.current) return;
      // The menu button (it closes the menu) plus everything in the sheet.
      const items = [toggleRef.current!, ...sheetRef.current.querySelectorAll<HTMLElement>("a[href], button")].filter(
        (el) => el.offsetParent !== null,
      );
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === -1 || i === items.length - 1 ? 0 : i + 1;
      e.preventDefault();
      items[next].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      delete root.dataset.menuOpen;
    };
  }, [open, closeMenu]);

  // Close the phone menu if the window grows to desktop size.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      {/* Dim the page behind the open phone menu (tap it to close). */}
      <AnimatePresence>
        {open && (
          <motion.div
            aria-hidden="true"
            data-overlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={closeMenu}
            className="fixed inset-0 z-40 bg-[#0B1B3F]/50 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* The header itself is see-through; only the rounded bar is solid. */}
      <header className="header-in pointer-events-none fixed inset-x-0 top-2 z-50 overflow-visible px-4 lg:top-3">
        <a
          href="#main"
          className="sr-only focus:pointer-events-auto focus:not-sr-only focus:absolute focus:top-3 focus:left-8 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2"
        >
          Skip to content
        </a>

        <div
          data-navbar
          className={cn(
            "pointer-events-auto mx-auto flex h-[60px] overflow-visible w-full max-w-[1200px] items-center justify-between rounded-full border border-[#E2E8F0] bg-white pr-3 pl-5 transition-[height,box-shadow] duration-200 motion-reduce:transition-none sm:pl-6 lg:h-[72px]",
            "shadow-[0_10px_30px_rgba(11,27,63,0.08)]",
            scrolled && "motion-safe:shadow-[0_12px_32px_rgba(11,27,63,0.13)] motion-safe:lg:h-16",
          )}
        >
          <div className="flex shrink-0 items-center">
            <Wordmark />
            <span aria-hidden="true" data-divider className="mx-4 hidden h-8 w-px bg-[#E2E8F0] lg:block xl:mx-6" />
          </div>

          {/* Desktop links, centred in the space between the logo and the button.
              `key` re-creates them right after hydration so the active link is right even on
              pages that were rendered ahead of time for another address (e.g. the 404 page). */}
          <nav aria-label="Main" className="hidden min-w-0 flex-1 justify-center lg:flex">
            <ul key={hydrated ? "client" : "server"} className="flex items-center gap-5 xl:gap-8">
              {links.map((item) =>
                item.href === "/services" ? (
                  <li key={item.href} className="flex">
                    <ServicesMenu open={servicesOpen} setOpen={setServicesOpen} active={isActive(item.href)} />
                  </li>
                ) : (
                  // Pointing at another link closes the dropdown straight away.
                  <li key={item.href} className="flex" onPointerEnter={() => setServicesOpen(false)}>
                    <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={navLinkClass}>
                      <NavBar>{item.label}</NavBar>
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="ml-4 hidden shrink-0 lg:block" onPointerEnter={() => setServicesOpen(false)}>
            <CtaButton />
          </div>

          {/* Round menu button: three lines that turn into an X */}
          <button
            ref={toggleRef}
            type="button"
            onClick={() => (open ? closeMenu() : setOpen(true))}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] text-[#0B1B3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] lg:hidden"
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden="true" className="relative block h-3.5 w-5">
              <span className={cn("absolute left-0 h-0.5 w-5 bg-current transition-all duration-200", open ? "top-1.5 rotate-45" : "top-0")} />
              <span className={cn("absolute top-1.5 left-0 h-0.5 w-5 bg-current transition-all duration-150", open ? "opacity-0" : "opacity-100")} />
              <span className={cn("absolute left-0 h-0.5 w-5 bg-current transition-all duration-200", open ? "top-1.5 -rotate-45" : "top-3")} />
            </span>
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              ref={sheetRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="pointer-events-auto fixed inset-x-4 top-20 max-h-[calc(100dvh-100px)] overflow-y-auto rounded-3xl border border-[#E2E8F0] bg-white p-2 shadow-[0_20px_48px_rgba(11,27,63,0.22)] lg:hidden"
            >
              <MobileLinks key={hydrated ? "client" : "server"} links={links} isActive={isActive} onNavigate={() => setOpen(false)} />
              {/* The extra bottom padding leaves room for the button's glow inside the scrolling sheet. */}
              <div className="px-3 pt-3 pb-5">
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={contactInfo.whatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#E2E8F0] font-semibold text-[#0B1B3F] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
                  >
                    <MessageCircle aria-hidden="true" className="h-4 w-4 text-[#1D4ED8]" />
                    WhatsApp
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <a
                    href={contactInfo.phone.href}
                    aria-label={`Call ${contactInfo.phone.display}`}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#E2E8F0] font-semibold text-[#0B1B3F] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
                  >
                    <Phone aria-hidden="true" className="h-4 w-4 text-[#1D4ED8]" />
                    Call
                  </a>
                </div>
                <CtaButton variant="full" className="mt-3" onClick={() => setOpen(false)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

/** Rows in the phone menu. "Services" opens in place to show the services and the CV Builder. */
function MobileLinks({
  links,
  isActive,
  onNavigate,
}: {
  links: { label: string; href: string }[];
  isActive: (href: string) => boolean;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const row = (active: boolean) =>
    cn(
      "relative flex h-14 w-full items-center justify-between rounded-xl px-4 text-lg font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1D4ED8]",
      active
        ? "text-[#1D4ED8] before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-full before:bg-[#1D4ED8] before:content-['']"
        : "text-[#0B1B3F]",
    );
  const sub =
    "flex min-h-12 items-center gap-3 rounded-xl px-4 py-1.5 text-[15px] font-semibold hover:bg-[#F4F8FF] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1D4ED8]";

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
                <ChevronDown aria-hidden="true" className={cn("h-5 w-5 transition-transform duration-200 motion-reduce:transition-none", expanded && "rotate-180")} />
              </button>
              {expanded && (
                <ul id="mobile-services" className="pb-2">
                  {services.map((s) => {
                    const Icon = SERVICE_ICONS[s.icon];
                    return (
                      <li key={s.id}>
                        <Link href={s.href} onClick={onNavigate} className={cn(sub, "text-[#0B1B3F]")}>
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F4F8FF] text-[#1D4ED8]">
                            <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
                          </span>
                          {s.name}
                        </Link>
                      </li>
                    );
                  })}
                  <li className="mx-4 my-1.5 h-px bg-[#E2E8F0]" aria-hidden="true" />
                  <li>
                    <Link href={cvBuilderLink.href} onClick={onNavigate} className={cn(sub, "text-[#0B1B3F]")}>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F4F8FF] text-[#1D4ED8]">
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
