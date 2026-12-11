"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { bundlePromo, bundleLinkLabel } from "@/config/bundle-promo";

/**
 * Step 4 (Download). Shown ONLY after the server has verified the payment
 * (Paystack, Stage 3). Nothing about data bundles appears on earlier steps.
 */
export function DownloadStep({
  fileName,
  reference,
  onDownload,
  busy,
}: {
  fileName: string;
  /** The verified payment reference, shown so the person can quote it if there is a problem. */
  reference: string;
  onDownload: () => void;
  busy?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Copy is not allowed here; the reference is still on screen to write down. */
    }
  }

  return (
    <div>
      <p className="inline-flex items-center gap-2 rounded-btn bg-[#F0FDF4] px-3 py-1.5 text-sm font-semibold text-[#166534]" role="status">
        <Icon name="check" className="h-4 w-4" />
        Payment confirmed
      </p>
      <h2 className="mt-4 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Your CV is ready</h2>
      <p className="mt-2 text-muted">Download your clean PDF. Edit it any time with your link.</p>

      <div className="mt-6 max-w-md">
        <button type="button" onClick={onDownload} disabled={busy} className={buttonClass("primary", "w-full")}>
          <Icon name="file" className="h-4 w-4" />
          Download PDF
        </button>
        <p className="mt-2 text-sm text-muted">{fileName}</p>

        <div className="mt-5 rounded-[12px] border border-line bg-[#F4F8FF] px-4 py-3">
          <p className="text-sm text-muted">Payment reference</p>
          <div className="mt-1 flex items-center justify-between gap-3">
            <code className="min-w-0 font-mono text-base font-semibold break-all text-navy">{reference}</code>
            <button
              type="button"
              onClick={copy}
              className="min-h-11 shrink-0 cursor-pointer rounded-btn border border-line bg-white px-4 text-sm font-semibold text-navy transition-colors duration-150 hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-sm text-muted">Keep this reference. You will need it if you have a problem.</p>
          <span className="sr-only" aria-live="polite">
            {copied ? "Payment reference copied" : ""}
          </span>
        </div>

        {bundlePromo.enabled && (
          <p className="mt-5 rounded-[12px] border border-[#E2E8F0] px-4 py-3 text-sm text-[#475569]">
            {bundlePromo.cvLine.before}{" "}
            <a
              href={bundlePromo.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={bundleLinkLabel(bundlePromo.cvLine.link)}
              className="inline-flex items-center gap-1 rounded-[2px] font-semibold text-[#1D4ED8] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              {bundlePromo.cvLine.link}
              <Icon name="arrow" className="h-3.5 w-3.5" />
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
