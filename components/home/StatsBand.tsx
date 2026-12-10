import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { showStatsBand, statsBand, visibleStats } from "@/config/stats";
import { StatNumber } from "./StatNumber";

/**
 * Navy band with the company line and a few true numbers (config/stats.ts).
 * Hidden when fewer than 3 stats have a value.
 * From 768px: one row with thin dividers. Phones: 2 columns, a thin line between rows.
 */
export function StatsBand() {
  if (!showStatsBand) return null;
  const n = visibleStats.length;
  return (
    <section aria-labelledby="stats-title" className="bg-[#0B1B3F] py-12 text-white lg:py-16">
      <div className="mx-auto w-full max-w-[1100px] px-5 text-center md:px-8">
        <h2 id="stats-title" className="text-[28px] leading-tight font-semibold tracking-tight lg:text-[36px]">
          {statsBand.headline}
        </h2>
        <span aria-hidden="true" className="mx-auto mt-4 block h-[3px] w-12 bg-[#1D4ED8]" />
        <p className="mt-4 text-[15px] text-[#C7D2FE]">{statsBand.subline}</p>

        <dl
          className="mx-auto mt-10 grid max-w-[960px] grid-cols-2 md:grid-cols-[repeat(var(--n),minmax(0,1fr))] lg:mt-12"
          style={{ ["--n" as string]: n }}
        >
          {visibleStats.map((s, i) => (
            <div
              key={s.key}
              className={[
                "flex flex-col-reverse items-center gap-2 px-4 py-6 md:py-2",
                // phones: a line above every row after the first
                i >= 2 ? "border-t border-white/20" : "",
                // an odd last item spans both columns on phones
                n % 2 === 1 && i === n - 1 ? "col-span-2 md:col-span-1" : "",
                // desktop: one row, thin dividers between items
                "md:border-t-0",
                i > 0 ? "md:border-l md:border-white/20" : "",
              ].join(" ")}
            >
              <dt className="text-[15px] leading-snug text-[#C7D2FE]">{s.label}</dt>
              <dd className="text-[40px] leading-none font-light text-white tabular-nums lg:text-[56px]">
                <StatNumber value={s.value} suffix={s.suffix} />
              </dd>
            </div>
          ))}
        </dl>

        <Link
          href={statsBand.button.href}
          className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-xl border border-white px-6 font-semibold text-white transition-colors duration-150 hover:bg-white hover:text-[#0B1B3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none lg:mt-12"
        >
          {statsBand.button.label}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
