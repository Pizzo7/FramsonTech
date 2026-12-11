"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * "Unlock your PDF" popup: GHS 20 · one CV · edit and re-download for 7 days,
 * with Mobile Money and Card buttons.
 *
 * Payments (Paystack, test mode) are added in Stage 3. Until then the buttons
 * explain that payment is not switched on yet. Nothing is charged and the clean
 * PDF is never made here.
 * Built on <dialog>: Escape closes it and keyboard focus stays inside.
 */
export function UnlockDialog({ open, onClose, priceLabel }: { open: boolean; onClose: () => void; priceLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [method, setMethod] = useState<"momo" | "card" | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="unlock-title"
      onClose={() => {
        setMethod(null);
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] max-w-none rounded-card border border-line bg-white p-0 text-navy backdrop:bg-[#0B1B3F]/60"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="unlock-title" className="text-xl font-bold">
            Unlock your PDF
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="-mt-1 -mr-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-btn text-navy hover:bg-[#F1F5F9]"
          >
            <Icon name="close" className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <p className="mt-1 text-muted">
          <strong className="text-navy">{priceLabel}</strong> · one CV · edit and re-download for 7 days
        </p>

        <div className="mt-6 grid gap-3">
          <PayButton active={method === "momo"} onClick={() => setMethod("momo")}>
            Mobile Money
          </PayButton>
          <PayButton active={method === "card"} onClick={() => setMethod("card")}>
            Card
          </PayButton>
        </div>

        <p className="mt-3 text-center text-xs text-muted">
          By paying you agree to the{" "}
          <a href="/terms#cv-builder-terms" target="_blank" rel="noopener" className="font-semibold text-brand underline underline-offset-2">
            Terms
          </a>
          .
        </p>

        {method && (
          <p role="status" className="mt-4 rounded-btn border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#92400E]">
            Online payment is not switched on yet, so nothing has been charged. Your draft is saved on this device. Please check back
            soon, or message us on WhatsApp for help.
          </p>
        )}

        <p className="mt-5 flex items-center justify-center gap-2 text-sm text-muted">
          <Icon name="lock" className="h-4 w-4" />
          Secure payment with Paystack
        </p>
      </div>
    </dialog>
  );
}

function PayButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex min-h-12 w-full cursor-pointer items-center justify-center rounded-btn border-2 px-4 font-semibold transition-colors",
        active ? "border-brand bg-brand-tint text-brand" : "border-line bg-white text-navy hover:border-brand",
      )}
    >
      {children}
    </button>
  );
}
