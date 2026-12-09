"use client";

import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { bundlePromo, bundleLinkLabel } from "@/config/bundle-promo";

/**
 * Step 4 (Download). Shown ONLY after the server has verified the payment
 * (Paystack, Stage 3). Nothing about data bundles appears on earlier steps.
 */
export function DownloadStep({ fileName, onDownload, busy }: { fileName: string; onDownload: () => void; busy?: boolean }) {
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
