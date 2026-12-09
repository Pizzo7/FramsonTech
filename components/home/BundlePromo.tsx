import { bundlePromo, bundleLinkLabel } from "@/config/bundle-promo";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";

/**
 * Home page card for the data bundle store (text lives in config/bundle-promo.ts).
 * Desktop: text left, network chips right. Mobile: one column, chips under the text,
 * full-width button. Solid colours only; plain-text network names (no logos).
 */
export function BundlePromo() {
  if (!bundlePromo.enabled) return null;
  const c = bundlePromo.card;
  return (
    <section aria-labelledby="bundle-title" className="px-5 pb-10 md:px-8 md:pb-12 lg:pb-14">
      <Reveal from="right">
        <div className="mx-auto max-w-[1100px] rounded-[20px] border border-[#E2E8F0] bg-[#F4F8FF] p-6 transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-10">
            <div className="min-w-0">
              <h2 id="bundle-title" className="text-[24px] leading-[1.15] font-bold text-[#0B1B3F] sm:text-[28px]">
                {c.heading}
              </h2>
              <p className="mt-1.5 text-base leading-6 text-[#475569]">{c.text}</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                <a
                  href={bundlePromo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={bundleLinkLabel(c.button)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#0B1B3F] px-5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#16294f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:w-auto"
                >
                  {c.button}
                  <Icon name="arrow" className="h-4 w-4" />
                </a>
                <p className="text-xs text-[#475569]">{c.note}</p>
              </div>
            </div>

            <ul aria-label="Networks" className="flex shrink-0 flex-wrap gap-2 md:max-w-[150px] md:flex-col md:items-stretch">
              {bundlePromo.networks.map((n) => (
                <li key={n} className="rounded-full border border-[#E2E8F0] bg-white px-4 py-1.5 text-center text-sm font-bold text-[#0B1B3F]">
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
