"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { MobileMenuContent, type NavLink } from "./MobileMenuContent";

/** Which side the menu comes from: the header hamburger or the floating button. */
export type MenuOrigin = "top" | "bottom";

/** Swipe the menu back this far (px), or flick it, to close it. */
const CLOSE_DISTANCE = 80;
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

/**
 * Phone and tablet menu (below 1024px): the round floating button at the
 * bottom-left, and the one menu panel. Opened from the header it slides down
 * from the top; opened from the floating button it slides up as a bottom sheet.
 * It always leaves the way it came.
 */
export function MobileMenu({
  open,
  origin,
  onOpen,
  onClose,
  links,
  isActive,
}: {
  open: boolean;
  origin: MenuOrigin;
  /** The floating button was pressed. */
  onOpen: (opener: HTMLElement) => void;
  onClose: () => void;
  links: NavLink[];
  isActive: (href: string) => boolean;
}) {
  const typing = useTyping();
  const hidden = open || typing;
  const panelRef = useRef<HTMLDivElement>(null);

  // While open: lock the page, hide the floating buttons, keep focus inside, Escape closes.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = [root.style.overflow, document.body.style.overflow, root.style.scrollbarGutter];
    // Keep the scrollbar's space (where there is one) so the page does not jump sideways.
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    root.dataset.menuOpen = "true";
    // Focus the panel itself: screen readers announce it, and no button looks pre-selected.
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>("a[href], button")].filter((el) => el.getClientRects().length > 0);
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === -1 || i === items.length - 1 ? 0 : i + 1;
      e.preventDefault();
      items[next].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      [root.style.overflow, document.body.style.overflow, root.style.scrollbarGutter] = previous;
      delete root.dataset.menuOpen;
    };
  }, [open, onClose]);

  return (
    <>
      {/* `menu-fab` is also hidden while a popup is open (globals.css). */}
      <motion.button
        type="button"
        onClick={(e) => onOpen(e.currentTarget)}
        whileTap={{ scale: 0.94 }}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "mobile-menu" : undefined}
        data-menu-fab
        className={cn(
          "menu-fab floating-action fixed bottom-[calc(16px+env(safe-area-inset-bottom,0px))] left-4 z-30 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-navy text-white shadow-[0_6px_18px_rgba(11,27,63,0.25)] duration-180 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden",
          // Visibility is only delayed on the way out, so the button can take focus as soon as it returns.
          hidden
            ? "invisible translate-y-3 opacity-0 transition-[opacity,translate,visibility] motion-reduce:translate-y-0"
            : "visible translate-y-0 opacity-100 transition-[opacity,translate]",
        )}
      >
        <Menu aria-hidden="true" className="h-5 w-5" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            aria-hidden="true"
            data-overlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-60 touch-none bg-navy/40 lg:hidden"
          />
        )}
        {open && (
          // Keyed by side, so a panel that is leaving keeps going its own way.
          <Panel key={origin} ref={panelRef} origin={origin} onClose={onClose}>
            <MobileMenuContent links={links} isActive={isActive} onNavigate={onClose} />
          </Panel>
        )}
      </AnimatePresence>
    </>
  );
}

/** The sliding panel. Drag its handle (or the strip with the Close button) back to close it. */
function Panel({
  ref,
  origin,
  onClose,
  children,
}: {
  ref: React.Ref<HTMLDivElement>;
  origin: MenuOrigin;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const reduce = !!useReducedMotion();
  const drag = useDragControls();
  const top = origin === "top";
  /** -1 leaves upwards, +1 leaves downwards. */
  const away = top ? -1 : 1;
  const offScreen = reduce ? { opacity: 0 } : { y: top ? "-100%" : "100%" };

  function onDragEnd(_: unknown, info: PanInfo) {
    const distance = info.offset.y * away;
    if (distance > CLOSE_DISTANCE || (info.velocity.y * away > CLOSE_VELOCITY && distance > 20)) onClose();
  }

  const startDrag = (e: React.PointerEvent) => drag.start(e);
  const handle = <span aria-hidden="true" className="h-1 w-10 rounded-full bg-[#CBD5E1]" />;

  return (
    <motion.div
      ref={ref}
      id="mobile-menu"
      data-origin={origin}
      role="dialog"
      aria-modal="true"
      aria-label="Main menu"
      tabIndex={-1}
      initial={offScreen}
      animate={reduce ? { opacity: 1 } : { y: 0 }}
      exit={offScreen}
      transition={{ duration: reduce ? 0.15 : 0.25, ease: "easeOut" }}
      drag="y"
      dragControls={drag}
      dragListener={false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={top ? { top: 1, bottom: 0 } : { top: 0, bottom: 1 }}
      onDragEnd={onDragEnd}
      className={cn(
        "fixed inset-x-0 z-60 flex max-h-[85dvh] w-full flex-col border-line bg-white outline-none lg:hidden",
        top
          ? "top-0 rounded-b-3xl border-b pt-[env(safe-area-inset-top,0px)] shadow-[0_12px_40px_rgba(11,27,63,0.18)]"
          : "bottom-0 rounded-t-3xl border-t pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-12px_40px_rgba(11,27,63,0.18)]",
      )}
    >
      {/* Only the strips start a drag, so the list in between can still scroll. */}
      <div className="relative h-14 shrink-0">
        <div data-drag-strip onPointerDown={startDrag} className="absolute inset-0 flex cursor-grab touch-none justify-center pt-3">
          {!top && handle}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-1.5 right-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-navy hover:bg-surface"
        >
          <X aria-hidden="true" className="h-5 w-5" />
          <span className="sr-only">Close</span>
        </button>
      </div>

      <div data-sheet-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
        {children}
      </div>

      {/* The top panel is pushed back up, so its handle is on the bottom edge. */}
      {top && (
        <div data-handle onPointerDown={startDrag} className="flex h-7 shrink-0 cursor-grab touch-none items-center justify-center">
          {handle}
        </div>
      )}
    </motion.div>
  );
}
