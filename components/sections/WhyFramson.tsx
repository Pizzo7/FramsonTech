import { whySection as cfg } from "@/config/why-us";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";
import { TiltCard } from "@/components/ui/TiltCard";
import { SECTION_ICONS } from "./icons";

/**
 * "Why choose Framson": equal cards in a regular grid
 * (3 columns from 1024px, 2 from 640px, 1 on mobile; 24px gaps; every row the same height).
 * The card with highlight: true is navy but the same size as the others.
 * Cards tilt towards the mouse and the icon floats above the surface (3D depth);
 * touch screens and "reduce motion" get a plain card.
 * Only enabled cards are shown (config/why-us.ts); if the last row is not full,
 * its cards are centred. With no cards, the section hides.
 *
 * Centring trick: the grid has 6 tracks on desktop (each card spans 2) and 4 on
 * tablet (each spans 2), so a short last row can start one track in.
 */
export function WhyFramson({ id = "why-framson" }: { id?: string }) {
  const cards = cfg.cards.filter((c) => c.enabled);
  if (cards.length === 0) return null;
  const n = cards.length;
  const lgRest = n % 3; // cards in a short last row on desktop
  const smRest = n % 2; // ... on tablet

  return (
    <section aria-labelledby={id} className="bg-[#F4F8FF] py-10 md:py-12 lg:py-14">
      <div className="mx-auto w-full max-w-[1100px] px-5 md:px-8">
        <SectionHeader id={id} title={cfg.heading} text={cfg.text} />

        <ul className="mt-12 grid auto-rows-fr items-stretch gap-6 sm:grid-cols-4 lg:grid-cols-6">
          {cards.map((card, i) => {
            const Icon = SECTION_ICONS[card.icon];
            const hi = !!card.highlight;
            // Short last row: shift its first card so the row sits in the middle.
            const lgShift = lgRest === 1 && i === n - 1 ? "lg:col-start-3" : lgRest === 2 && i === n - 2 ? "lg:col-start-2" : "";
            const smShift = smRest === 1 && i === n - 1 ? "sm:col-start-2" : "";
            return (
              <li key={card.title} className={cn("sm:col-span-2", smShift, smShift && !lgShift && "lg:col-start-auto", lgShift)}>
                <Reveal duration={0.5} delay={(i % 3) * 0.08} className="h-full">
                  <TiltCard
                    className={cn(
                      "rounded-[20px] border p-6 shadow-[0_1px_2px_rgba(11,27,63,0.06),0_10px_20px_-12px_rgba(11,27,63,0.18)] transition-[box-shadow,border-color] duration-200 hover:border-[#1D4ED8]/40 hover:shadow-[0_8px_18px_-10px_rgba(11,27,63,0.22),0_28px_48px_-24px_rgba(11,27,63,0.40)] motion-reduce:transition-none lg:p-7",
                      hi ? "border-[#0B1B3F] bg-[#0B1B3F]" : "border-[#E2E8F0] bg-white",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-xl text-[#1D4ED8] [transform:translateZ(34px)] shadow-[0_6px_14px_-6px_rgba(11,27,63,0.35)]",
                        hi ? "bg-white" : "bg-[#F4F8FF]",
                      )}
                    >
                      <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={2} />
                    </span>
                    <h3 className={cn("mt-5 text-[19px] leading-snug font-bold [transform:translateZ(18px)]", hi ? "text-white" : "text-[#0B1B3F]")}>
                      {card.title}
                    </h3>
                    <p className={cn("mt-2 text-[15.5px] leading-[1.6] [transform:translateZ(8px)]", hi ? "text-[#CBD5E1]" : "text-[#475569]")}>
                      {card.text}
                    </p>
                  </TiltCard>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
