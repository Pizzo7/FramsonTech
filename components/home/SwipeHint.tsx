"use client";

import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MoveHorizontal } from "lucide-react";
import { useMediaQuery } from "@/lib/use-browser";

/** Remembers, on this device, that the visitor knows the cards can be swiped. */
const KEY = "framson-swipe-hint-seen";

/** Covers this visit even when storage is blocked. */
let dismissed = false;
const listeners = new Set<() => void>();

export function swipeHintSeen() {
  if (dismissed) return true;
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissSwipeHint() {
  if (dismissed) return;
  dismissed = true;
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    /* storage unavailable: hidden for this visit only */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/**
 * "Swipe to see more", shown once to touch users on small screens.
 * Decorative only (the carousel has its own screen-reader controls), so it is
 * hidden from assistive technology and cannot take focus.
 */
export function SwipeHint() {
  const phone = useMediaQuery("(pointer: coarse) and (max-width: 767px)");
  const seen = useSyncExternalStore(subscribe, swipeHintSeen, () => true);
  // Once shown, keep its space for this visit so the cards do not jump when it fades.
  const [shown, setShown] = useState(false);
  if (phone && !seen && !shown) setShown(true);
  if (!phone || !shown) return null;

  return (
    <div aria-hidden="true" data-swipe-hint className="flex h-8 justify-center">
      <AnimatePresence>
        {!seen && (
          <motion.span
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3 py-1.5 text-[13px] leading-5 font-semibold text-[#1D4ED8] select-none"
          >
            Swipe to see more
            <MoveHorizontal className="swipe-nudge h-4 w-4" />
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
