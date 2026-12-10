"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { AlertCircle, Check, X } from "lucide-react";
import { dismissToast, toastStore, type Toast } from "@/lib/toast";
import { cn } from "@/lib/cn";

/** Seconds a success message stays up. */
const SECONDS = 6;

/**
 * Shows the current toast: top-centre below the header on phones, bottom-right
 * on larger screens. It never takes keyboard focus.
 * Success closes itself after 6 seconds (paused while hovered, touched or
 * focused). Errors stay until closed, because they have a button to press.
 */
export function Toaster() {
  const toast = useSyncExternalStore(toastStore.subscribe, toastStore.get, () => null);
  const reduce = !!useReducedMotion();
  const card = (t: Toast) => <ToastCard key={t.id} toast={t} reduce={reduce} />;

  return (
    <div className="pointer-events-none fixed inset-x-4 top-[calc(var(--header-h)+16px)] z-[60] flex justify-center sm:inset-x-auto sm:top-auto sm:right-24 sm:bottom-6">
      {/* Both regions are always on the page, so screen readers hear new messages. */}
      <div role="status" aria-live="polite" className="w-full max-w-[360px] empty:hidden sm:w-[360px]">
        <AnimatePresence>{toast?.kind === "success" && card(toast)}</AnimatePresence>
      </div>
      <div role="alert" className="w-full max-w-[360px] empty:hidden sm:w-[360px]">
        <AnimatePresence>{toast?.kind === "error" && card(toast)}</AnimatePresence>
      </div>
    </div>
  );
}

function ToastCard({ toast, reduce }: { toast: Toast; reduce: boolean }) {
  const timed = toast.kind === "success";
  const left = useMotionValue(1);
  const timer = useRef<AnimationPlaybackControls | null>(null);

  useEffect(() => {
    if (!timed) return;
    const t = animate(left, 0, { duration: SECONDS, ease: "linear", onComplete: dismissToast });
    timer.current = t;
    return () => t.stop();
  }, [timed, left]);

  const pause = () => timer.current?.pause();
  const play = () => timer.current?.play();

  return (
    <motion.div
      data-toast={toast.kind}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.96 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.96 }}
      transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 380, damping: 28 }}
      // Swipe sideways to dismiss.
      drag="x"
      dragSnapToOrigin
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) dismissToast();
      }}
      onPointerEnter={pause}
      onPointerLeave={play}
      onFocus={pause}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && play()}
      style={{ touchAction: "pan-y" }}
      className="pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-[0_12px_32px_rgba(11,27,63,0.14)]"
    >
      <span
        aria-hidden="true"
        className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white", timed ? "bg-[#15803D]" : "bg-[#B91C1C]")}
      >
        {timed ? <Check className="h-4 w-4" strokeWidth={3} /> : <AlertCircle className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1">
        {toast.title && <p className="font-bold text-[#0B1B3F]">{toast.title}</p>}
        <p className={cn("text-sm leading-normal", toast.title ? "text-[#475569]" : "font-medium text-[#0B1B3F]")}>{toast.text}</p>
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              dismissToast();
              toast.action!.onClick();
            }}
            className="mt-1 min-h-9 cursor-pointer rounded-sm font-bold text-[#1D4ED8] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Close message"
        className="-mt-1 -mr-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
      {timed && <motion.span aria-hidden="true" style={{ scaleX: left }} className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-[#15803D]" />}
    </motion.div>
  );
}
