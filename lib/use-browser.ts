"use client";

import { useSyncExternalStore } from "react";

/** True when a CSS media query matches. Always false during server rendering. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True when the browser tab is visible. */
export function useTabVisible() {
  return useSyncExternalStore(
    (onChange) => {
      document.addEventListener("visibilitychange", onChange);
      return () => document.removeEventListener("visibilitychange", onChange);
    },
    () => document.visibilityState === "visible",
    () => true,
  );
}

type Connection = {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (t: string, f: () => void) => void;
  removeEventListener?: (t: string, f: () => void) => void;
};
const connection = () => (typeof navigator !== "undefined" ? (navigator as Navigator & { connection?: Connection }).connection : undefined);

/** True when videos should not load at all: "data saver" is on, or the connection is 2G. */
export function usePostersOnly() {
  return useSyncExternalStore(
    (onChange) => {
      const c = connection();
      c?.addEventListener?.("change", onChange);
      return () => c?.removeEventListener?.("change", onChange);
    },
    () => {
      const c = connection();
      return !!c?.saveData || c?.effectiveType === "slow-2g" || c?.effectiveType === "2g";
    },
    () => false,
  );
}
