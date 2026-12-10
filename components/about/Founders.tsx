import Image from "next/image";
import { Mail, Quote } from "lucide-react";
import { founders, initials, shown } from "@/config/founders";
import { Reveal } from "@/components/motion/Reveal";

/** LinkedIn mark in Lucide's style (Lucide 1.x no longer ships brand icons). */
function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]";
const iconLink = `inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] text-[#0B1B3F] transition-colors duration-150 hover:border-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white motion-reduce:transition-none ${focus}`;
/** Round photo: 88px on phones, 112px from 768px. 3px white border, then a thin ring 3px outside it. */
const photoCircle =
  "relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-full border-[3px] border-white bg-[#0B1B3F] outline outline-1 outline-offset-[3px] outline-[#E2E8F0] md:h-[112px] md:w-[112px]";
/**
 * Every card has the same 4 rows (quote / person / line / links), shared across
 * both cards with CSS subgrid. An empty row has no height in either card, and a
 * row that is filled in one card keeps the other card's person block level.
 */
const SUB = "row-span-4 grid grid-rows-subgrid gap-0";

/**
 * "Meet the founders" on the About page. Soft blue band, two equal white cards
 * (side by side from 768px, stacked on phones). Data from config/founders.ts.
 */
export function Founders({ className, headingClass, containerClass }: { className?: string; headingClass: string; containerClass: string }) {
  return (
    <section
      id="founders"
      aria-labelledby="founders-title"
      className={`scroll-mt-[calc(var(--header-h)+16px)] bg-[#F4F8FF] py-12 lg:py-16 ${className ?? ""}`}
    >
      <div className={containerClass}>
        <h2 id="founders-title" className={`${headingClass} text-center`}>
          Meet the founders
        </h2>
        <p className="mx-auto mt-3 max-w-[640px] text-center text-[18px] leading-[1.6] text-[#475569]">
          Two founders, one team. You deal with the people who build your project.
        </p>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {founders.map((f, i) => (
            <li key={f.name} className={SUB}>
              <Reveal duration={0.45} delay={i * 0.08} className={SUB}>
                <article
                  className={`${SUB} rounded-[24px] border border-[#E2E8F0] bg-white p-7 shadow-[0_8px_24px_rgba(11,27,63,0.06)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(11,27,63,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
                >
                  {/* 1. Optional quote */}
                  {shown(f.quote) ? (
                    <figure className="mb-6">
                      <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B1B3F] text-white">
                        <Quote className="h-[18px] w-[18px]" />
                      </span>
                      <blockquote className="mt-4 text-[19px] leading-[1.6] text-[#0B1B3F]">{f.quote}</blockquote>
                    </figure>
                  ) : (
                    <div aria-hidden="true" />
                  )}

                  {/* 2. Person block: round photo, then name and title */}
                  <div className="flex items-center gap-5">
                    <div className={photoCircle}>
                      {f.photo ? (
                        <Image src={f.photo} alt={f.photoAlt} fill sizes="(min-width: 768px) 112px, 88px" className="object-cover object-[center_20%]" />
                      ) : (
                        <span role="img" aria-label={f.photoAlt} className="absolute inset-0 flex items-center justify-center text-[32px] font-bold text-white">
                          {initials(f.name)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[22px] leading-[28px] font-bold text-[#0B1B3F]">{f.displayName}</h3>
                      {shown(f.title) && <p className="mt-1 text-[16px] leading-[24px] font-semibold text-[#1D4ED8]">{f.title}</p>}
                    </div>
                  </div>

                  {/* 3. One line, full card width */}
                  {shown(f.line) ? <p className="mt-4 text-[17px] leading-[1.6] text-[#475569]">{f.line}</p> : <div aria-hidden="true" />}

                  {/* 4. Links, only when set */}
                  {shown(f.linkedin) || shown(f.email) ? (
                    <div className="mt-5 flex gap-2">
                      {shown(f.linkedin) && (
                        <a href={f.linkedin} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label={`${f.name} on LinkedIn (opens in a new tab)`}>
                          <LinkedinIcon className="h-4 w-4" />
                        </a>
                      )}
                      {shown(f.email) && (
                        <a href={`mailto:${f.email}`} className={iconLink} aria-label={`Email ${f.name}`}>
                          <Mail aria-hidden="true" className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <div aria-hidden="true" />
                  )}
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
