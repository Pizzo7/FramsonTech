/** A tiny store for the one toast shown by <Toaster />. */
export type Toast = {
  id: number;
  kind: "success" | "error";
  title?: string;
  text: string;
  action?: { label: string; onClick: () => void };
};

let current: Toast | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const set = (t: Toast | null) => {
  current = t;
  listeners.forEach((l) => l());
};

export const showToast = (t: Omit<Toast, "id">) => set({ ...t, id: nextId++ });
export const dismissToast = () => set(null);
export const toastStore = {
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
  get: () => current,
};
