"use client";

import { useSyncExternalStore } from "react";

/** Which side the phone menu comes from: the header hamburger or the floating button. */
export type MenuOrigin = "top" | "bottom";
type MenuState = { open: boolean; origin: MenuOrigin };

/**
 * Open/closed state of the phone menu, shared by the header (hamburger) and the
 * floating menu button, which live in different parts of the page.
 */
const CLOSED: MenuState = { open: false, origin: "top" };
let state = CLOSED;
let opener: HTMLElement | null = null;
const listeners = new Set<() => void>();

function set(next: MenuState) {
  state = next;
  listeners.forEach((f) => f());
}

export function openMenu(origin: MenuOrigin, from: HTMLElement) {
  opener = from;
  set({ open: true, origin });
}

export function closeMenu() {
  if (state.open) set({ ...state, open: false });
}

/** The button that opened the menu, so focus can go back to it. */
export const menuOpener = () => opener;

export function useMenu() {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => state,
    () => CLOSED,
  );
}
