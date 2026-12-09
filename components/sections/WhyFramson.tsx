import { whySection as cfg } from "@/config/why-us";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";
import { SECTION_ICONS } from "./icons";

/**
 * "Why choose Framson": six proof cards (3 columns desktop, 2 tablet, 1 mobile).
 * The first card is the big navy one: two columns wide and two rows tall on desktop,
 * so six cards fill three neat rows (a 2-column card alone would leave one orphan).
 * Only cards with enabled: true in config/why-us.ts are shown; with none, the section hides.
 */
export function WhyFramson({ id = "why-framson" }: { id?: string }) {
  const cards = cfg.cards.filter((c) => c.enabled);
  if (cards.length === 0) return null;
  // Six cards: the lead card is 2 columns x 2 rows, giving three full rows on desktop.
  const leadTall = cards.length === 6;
  return (
    <section aria-labelledby={id} className="bg-[#F4F8FF] py-10 md:py-12 lg:py-14">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <SectionHeader id={id} label={cfg.label} title={cfg.heading} text={cfg.text} />

        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {cards.map((card, i) => {
            const Icon = SECTION_ICONS[card.icon];
            const lead = i === 0;
            return (
              <li key={card.title} className={cn(lead && "lg:col-span-2", lead && leadTall && "lg:row-span-2")}>
                <Reveal duration={0.5} delay={(i % 3) * 0.08} className="h-full">
                  <div
                    className={cn(
                      "flex h-full flex-col rounded-[16px] border p-6 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_8px_20px_-10px_rgba(11,27,63,0.25)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7",
                      lead ? "border-[#0B1B3F] bg-[#0B1B3F] text-white lg:justify-center lg:p-10" : "border-[#E2E8F0] bg-white",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] border",
                        lead ? "border-white/20 bg-white text-[#1D4ED8]" : "border-[#E2E8F0] bg-[#F4F8FF] text-[#1D4ED8]",
                      )}
                    >
                      <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={2} />
                    </span>
                    <h3 className={cn("mt-5 font-bold", lead ? "text-2xl text-white" : "text-xl text-[#0B1B3F]")}>{card.title}</h3>
                    <p className={cn("mt-2 leading-relaxed", lead ? "text-lg text-white/85" : "text-[#475569]")}>{card.text}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>

      </div>
    </section>
  );
}
