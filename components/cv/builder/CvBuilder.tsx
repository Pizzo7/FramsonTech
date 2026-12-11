"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cvFileName, emptyCv, type Cv, type Suggestion } from "@/lib/cv/schema";
import { StepBar } from "./StepBar";
import { CONSENT_VERSION } from "@/lib/cv/consent";
import { UploadStep } from "./UploadStep";
import { GuidedForm } from "./GuidedForm";
import { RefineStep } from "./RefineStep";
import { PreviewStep } from "./PreviewStep";
import { DownloadStep } from "./DownloadStep";
import { applySuggestions, clearDraft, emptyDraft, loadDraft, postJson, saveDraft, type Draft, type Step } from "./state";

type RefineResponse = { mode: "ai" | "basic" | "failed"; cv: Cv; suggestions: Suggestion[]; flags: string[] };

/** How many earlier versions "Undo" can go back through. */
const MAX_HISTORY = 5;

const subscribeNoop = () => () => {};

/**
 * The 4-step CV builder: 1 Upload (or guided form) · 2 AI refine · 3 Preview · 4 Download.
 * The draft is saved on this device as you go (localStorage), so a refresh does not lose work.
 * Step 4 (Download) opens only after payment is confirmed by the server (Stage 3).
 */
export function CvBuilder({ priceLabel }: { priceLabel: string }) {
  // Wait until we are in the browser before reading the saved draft.
  const inBrowser = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!inBrowser) {
    return <div className="min-h-[420px] rounded-card border border-line bg-white" aria-busy="true" />;
  }
  return <Builder priceLabel={priceLabel} />;
}

function Builder({ priceLabel }: { priceLabel: string }) {
  const reduce = useReducedMotion();
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Where "Back" from the guided form goes (upload, or preview when editing). */
  const [formReturn, setFormReturn] = useState<Step>("upload");
  /** Earlier versions of the CV for "Undo" on the refine step (newest last). Kept in memory only. */
  const [history, setHistory] = useState<Cv[]>([]);
  const top = useRef<HTMLDivElement>(null);
  /**
   * Set ONLY after the server verifies a payment (Paystack, Stage 3). Kept in memory,
   * never in the saved draft, so step 4 cannot be opened by editing browser storage.
   */
  const [paidOrder] = useState<{ reference: string } | null>(null);

  useEffect(() => saveDraft(draft), [draft]);

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  function goTo(step: Step) {
    setError(null);
    update({ step });
    // Bring the new step into view and move keyboard focus to its heading.
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      const h = top.current?.querySelector<HTMLElement>("h2");
      h?.setAttribute("tabindex", "-1");
      h?.focus({ preventScroll: true });
    });
  }

  async function refine(body: { text: string } | { cv: Cv }, fileName: string | null) {
    setBusy(true);
    setError(null);
    try {
      // Only called after the person ticked the consent box; the server refuses the call without it.
      const r = await postJson<RefineResponse>("/api/cv/refine", { ...body, consent: true, consentVersion: CONSENT_VERSION });
      // The refine step starts from the improved CV; the original is kept for Compare / Restore.
      const improved = r.mode === "failed" ? r.cv : applySuggestions(r.cv, r.suggestions);
      setDraft((d) => ({ ...d, cv: improved, baseCv: r.cv, suggestions: r.suggestions, decisions: {}, mode: r.mode, flags: r.flags, fileName: fileName ?? d.fileName }));
      setHistory([]);
      goTo("refine");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  /** Undo the last AI change on the refine step. */
  function undo() {
    const prev = history.at(-1);
    if (!prev) return;
    setHistory((h) => h.slice(0, -1).slice(-MAX_HISTORY));
    update({ cv: prev });
  }

  const stepNumber = paidOrder ? 4 : draft.step === "refine" ? 2 : draft.step === "preview" ? 3 : 1;
  const cv = draft.cv ?? emptyCv();

  /** Stepper: which finished steps can be opened again. */
  const canGo = (n: number) => !paidOrder && (n === 1 || (n === 2 && !!draft.baseCv) || n === 3);
  function onGo(n: number) {
    if (n === 1) {
      setFormReturn("upload");
      goTo(draft.fileName ? "upload" : "form");
    } else if (n === 2) goTo("refine");
    else if (n === 3) goTo("preview");
  }

  const stepKey = paidOrder ? "download" : draft.step;

  return (
    <div ref={top} className="scroll-mt-24">
      <StepBar current={stepNumber} canGo={canGo} onGo={onGo} />

      {error && (
        <p role="alert" className="mt-6 rounded-btn border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
          {error}
        </p>
      )}

      {/* Each step fades in with a short 8px slide. */}
      <motion.div
        key={stepKey}
        className="mt-8 [&_h2]:outline-none"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0.01 : 0.2, ease: "easeOut" }}
      >
        {paidOrder && (
          <DownloadStep
            fileName={cvFileName(cv)}
            reference={paidOrder.reference}
            onDownload={() => {
              /* Stage 3: fetch the clean PDF from the server for this verified order. */
            }}
          />
        )}

        {!paidOrder && draft.step === "upload" && (
          <UploadStep
            busy={busy}
            uploadedName={draft.baseCv ? draft.fileName : null}
            onContinue={() => goTo("refine")}
            onUploaded={(text, name) => refine({ text }, name)}
            onUseForm={() => {
              setFormReturn("upload");
              if (!draft.cv) update({ cv: emptyCv() });
              goTo("form");
            }}
          />
        )}

        {!paidOrder && draft.step === "form" && (
          <GuidedForm
            cv={cv}
            busy={busy}
            onChange={(next) => update({ cv: next, baseCv: null, suggestions: [], decisions: {} })}
            onBack={() => goTo(formReturn)}
            backLabel={formReturn === "preview" ? "Back to preview" : "Back"}
            onRefine={() => refine({ cv }, null)}
            onPreview={() => goTo("preview")}
          />
        )}

        {!paidOrder && draft.step === "refine" && draft.baseCv && (
          <RefineStep
            cv={cv}
            original={draft.baseCv}
            mode={draft.mode}
            flags={draft.flags}
            onChange={(next) => update({ cv: next })}
            canUndo={history.length > 0}
            onUndo={undo}
            onRestore={() => {
              setHistory([]);
              update({ cv: draft.baseCv });
            }}
            onBack={() => goTo(draft.fileName ? "upload" : "form")}
            onNext={() => goTo("preview")}
          />
        )}

        {!paidOrder && draft.step === "preview" && (
          <PreviewStep
            cv={cv}
            template={draft.template}
            onTemplate={(template) => update({ template })}
            onEdit={() => {
              setFormReturn("preview");
              goTo("form");
            }}
            onBack={() => goTo(draft.baseCv ? "refine" : "form")}
            priceLabel={priceLabel}
          />
        )}
      </motion.div>

      {(draft.cv || draft.step !== "upload") && (
        <p className="mt-8 text-sm text-muted">
          Your draft is saved on this device only.{" "}
          <button
            type="button"
            className="cursor-pointer font-semibold text-brand underline underline-offset-2"
            onClick={() => {
              if (!window.confirm("Delete your CV draft from this device and start again?")) return;
              clearDraft();
              setDraft(emptyDraft());
              setHistory([]);
              setError(null);
            }}
          >
            Delete my draft and start again
          </button>
        </p>
      )}
    </div>
  );
}
