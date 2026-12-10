"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { headerNav, visibleProducts } from "@/content/business";
import { visibleProjects } from "@/data/projects";
import { cn } from "@/lib/cn";
import { CtaButton } from "@/components/ui/CtaButton";
import { Wordmark } from "./Wordmark";
import { ServicesMenu } from "./ServicesMenu";
import { MobileMenu, type MenuOrigin } from "./MobileMenu";
import { NavBar, navLinkClass } from "./NavBar";
import { cvBuilderLink } from "./cvBuilderLink";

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
 * Below 1024px: logo and a round menu button that opens the menu from the top (MobileMenu).
 */
export function Header() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false); // phone menu
  const [origin, setOrigin] = useState<MenuOrigin>("top"); // the side it opens from
  const [servicesOpen, setServicesOpen] = useState(false); // desktop dropdown
  const [lastPath, setLastPath] = useState(pathname);
  /** The button that opened the phone menu, so focus can go back to it. */
  const openerRef = useRef<HTMLElement>(null);
  const giveFocusBack = useRef(false);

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

  const openMenu = useCallback((from: MenuOrigin, opener: HTMLElement) => {
    openerRef.current = opener;
    setOrigin(from);
    setOpen(true);
  }, []);
  const openFromBottom = useCallback((opener: HTMLElement) => openMenu("bottom", opener), [openMenu]);
  const closeMenu = useCallback(() => {
    giveFocusBack.current = true;
    setOpen(false);
  }, []);

  // Runs after the menu has closed, when the button that opened it is visible again.
  useEffect(() => {
    if (open || !giveFocusBack.current) return;
    giveFocusBack.current = false;
    openerRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Close the phone menu if the window grows to desktop size.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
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
            type="button"
            onClick={(e) => (open ? closeMenu() : openMenu("top", e.currentTarget))}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? "mobile-menu" : undefined}
            data-hamburger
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
      </header>

      <MobileMenu
        key={hydrated ? "client" : "server"}
        open={open}
        origin={origin}
        onOpen={openFromBottom}
        onClose={closeMenu}
        links={links}
        isActive={isActive}
      />
    </>
  );
}
