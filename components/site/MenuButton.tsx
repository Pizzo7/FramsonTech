"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { Menu } from "lucide-react";
import { cn } from "@/lib/cn";
import { openMenu, useMenu } from "./menuStore";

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
 * Round navy menu button at the bottom of the floating column (below 1024px).
 * Opens the menu as a bottom sheet. Hidden while the menu is open, while typing,
 * and while a popup is open (globals.css).
 */
export function MenuButton() {
  const { open } = useMenu();
  const typing = useTyping();
  const hidden = open || typing;
  return (
    <motion.button
      type="button"
      onClick={(e) => openMenu("bottom", e.currentTarget)}
      whileTap={{ scale: 0.94 }}
      aria-label="Open menu"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? "mobile-menu" : undefined}
      data-menu-fab
      className={cn(
        "menu-fab floating-action pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-navy text-white shadow-[0_6px_18px_rgba(11,27,63,0.25)] duration-180 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden",
        // Visibility is only delayed on the way out, so the button can take focus as soon as it returns.
        hidden ? "invisible opacity-0 transition-[opacity,visibility]" : "visible opacity-100 transition-opacity",
      )}
    >
      <Menu aria-hidden="true" className="h-5 w-5" />
    </motion.button>
  );
}
