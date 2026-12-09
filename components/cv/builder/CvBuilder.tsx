"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cvFileName, emptyCv, setAtPath, type Cv, type Suggestion } from "@/lib/cv/schema";
import { StepBar } from "./StepBar";
import { UploadStep } from "./UploadStep";
import { GuidedForm } from "./GuidedForm";
import { RefineStep } from "./RefineStep";
import { PreviewStep } from "./PreviewStep";
import { DownloadStep } from "./DownloadStep";
import { clearDraft, emptyDraft, loadDraft, postJson, saveDraft, type Decision, type Draft, type Step } from "./state";

type RefineResponse = { mode: "ai" | "basic"; cv: Cv; suggestions: Suggestion[]; flags: string[] };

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
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Where "Back" from the guided form goes (upload, or preview when editing). */
  const [formReturn, setFormReturn] = useState<Step>("upload");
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
      top.current?.scrollIntoView({ block: "start" });
      const h = top.current?.querySelector<HTMLElement>("h2");
      h?.setAttribute("tabindex", "-1");
      h?.focus({ preventScroll: true });
    });
  }

  /** The CV with every accepted or edited suggestion applied. */
  function applied(d: Draft): Cv | null {
    if (!d.baseCv) return d.cv;
    let cv = d.baseCv;
    for (const s of d.suggestions) {
      const dec = d.decisions[s.path];
      if (dec && (dec.status === "accepted" || dec.status === "edited")) cv = setAtPath(cv, s.path, dec.value);
    }
    return cv;
  }

  async function refine(body: { text: string } | { cv: Cv }, fileName: string | null) {
    setBusy(true);
    setError(null);
    try {
      const r = await postJson<RefineResponse>("/api/cv/refine", body);
      const decisions: Record<string, Decision> = {};
      for (const s of r.suggestions) decisions[s.path] = { status: "pending", value: s.improved };
      setDraft((d) => ({ ...d, cv: r.cv, baseCv: r.cv, suggestions: r.suggestions, decisions, mode: r.mode, flags: r.flags, fileName: fileName ?? d.fileName }));
      goTo("refine");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const stepNumber = paidOrder ? 4 : draft.step === "refine" ? 2 : draft.step === "preview" ? 3 : 1;
  const cv = draft.cv ?? emptyCv();

  return (
    <div ref={top} className="scroll-mt-24">
      <StepBar current={stepNumber} />

      {error && (
        <p role="alert" className="mt-6 rounded-btn border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
          {error}
        </p>
      )}

      <div className="mt-8 [&_h2]:outline-none" key={paidOrder ? "download" : draft.step}>
        {paidOrder && (
          <DownloadStep
            fileName={cvFileName(cv)}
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
            cv={draft.baseCv}
            suggestions={draft.suggestions}
            decisions={draft.decisions}
            mode={draft.mode}
            flags={draft.flags}
            onDecide={(path, d) => setDraft((x) => ({ ...x, decisions: { ...x.decisions, [path]: d } }))}
            onAcceptAll={() =>
              setDraft((x) => {
                const decisions = { ...x.decisions };
                for (const s of x.suggestions) if ((decisions[s.path]?.status ?? "pending") === "pending") decisions[s.path] = { status: "accepted", value: s.improved };
                return { ...x, decisions };
              })
            }
            onBack={() => goTo(draft.fileName ? "upload" : "form")}
            onNext={() => {
              update({ cv: applied(draft) });
              goTo("preview");
            }}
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
            onBack={() => goTo(draft.suggestions.length ? "refine" : "form")}
            priceLabel={priceLabel}
          />
        )}
      </div>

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
