import Link from "next/link";
import { serviceCards } from "@/content/business";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { sideFor } from "@/components/motion/reveal-side";
import { ScrollVideo } from "@/components/ui/ScrollVideo";

/**
 * Home "Our Services" grid, from 768px up (phones get <ServiceStack /> instead).
 * Cards lift and tilt on hover and slide in from alternating sides.
 *
 * Every media box is the same: 16:10, full width, video covers it, navy behind.
 *
 * Rows line up across cards with CSS subgrid: the list defines the rows, and
 * each card spans 5 of them (video / title / description / bullets / link).
 * A two-line title in one card moves the descriptions of the whole row down
 * together, and the "Learn more" links sit on one line. Every wrapper between
 * the list and the card's content passes the rows through (SUB).
 * Without subgrid support, titles get a one-line minimum height instead
 * (.svc-title in globals.css).
 */
const SUB = "row-span-5 grid grid-rows-subgrid gap-0";

export function ServiceImageCards() {
  return (
    <ul className="mt-10 hidden gap-5 md:grid md:grid-cols-2 lg:grid-cols-3">
      {serviceCards.map((item, i) => (
        <li key={item.slug} className={SUB}>
          <Reveal from={sideFor(i)} delay={(i % 3) * 0.06} className={SUB}>
            <Card outerClassName={SUB} className={`group overflow-hidden ${SUB}`}>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy">
                <ScrollVideo
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  src={item.video.src}
                  poster={item.video.poster}
                  label={item.video.label}
                  videoClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>
              <h3 className="svc-title mb-1.5 px-5 pt-5 text-[20px] leading-[26px] font-bold tracking-tight text-navy">{item.title}</h3>
              <p className="mb-3 line-clamp-2 px-5 text-[15px] leading-[22px] text-muted">{item.summary}</p>
              <ul className="flex flex-col gap-1.5 px-5">
                {item.points.map((p) => (
                  <li key={p} className="flex items-center gap-2.5 text-[15px] leading-[22px] text-navy">
                    <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mx-5 mt-4 mb-5 border-t border-[#E2E8F0] pt-3.5">
                <Link
                  href={`/services#${item.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-[4px] font-semibold text-brand hover:text-brand-hover"
                >
                  Learn more<span className="sr-only"> about {item.title}</span>
                  <Icon name="arrow" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </Card>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
