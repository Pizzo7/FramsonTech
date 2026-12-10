import { cvHowItWorks as c } from "@/content/business";
import { buttonClass } from "@/components/ui/Button";
import { ScrollVideo } from "@/components/ui/ScrollVideo";

/**
 * "See how it works" card at the top of the CV Builder page.
 * Mobile: text, video, button. Desktop: text + button left, video right (~55%),
 * vertically centred (items-center).
 */
export function HowItWorksCard({ startHref }: { startHref: string }) {
  return (
    <section
      aria-labelledby="cv-how-heading"
      className="grid gap-6 rounded-card border border-line bg-white p-5 sm:p-8 lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] lg:items-center lg:gap-10"
    >
      <div>
        <h2 id="cv-how-heading" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          {c.heading}
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-muted">{c.text}</p>
        {/* Wrapper handles visibility: "hidden" on the link itself would clash with the button's inline-flex. */}
        <div className="mt-7 hidden lg:block">
          <a href={startHref} className={buttonClass("primary")}>
            {c.button}
          </a>
        </div>
      </div>

      <div>
        <ScrollVideo src={c.video} poster={c.poster} label="CV builder demo video" description={c.description} className="rounded-2xl border border-[#E2E8F0]" />
      </div>

      <div className="lg:hidden">
        <a href={startHref} className={buttonClass("primary", "w-full sm:w-auto")}>
          {c.button}
        </a>
      </div>
    </section>
  );
}
