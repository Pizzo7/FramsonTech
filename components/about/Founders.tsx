import Image from "next/image";
import { Mail, Quote } from "lucide-react";
import { founders, initials, shown, type Founder } from "@/config/team";
import { Reveal } from "@/components/motion/Reveal";
import { accentFont } from "@/lib/fonts";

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

/**
 * Soft "squircle" photo: 80 x 96 on phones, 92 x 110 from 768px.
 * 3px white border, then a thin blue ring 3px outside it.
 */
const photoShape =
  "relative h-[96px] w-[80px] shrink-0 overflow-hidden border-[3px] border-white bg-[#0B1B3F] outline-2 outline-offset-[3px] outline-[#BFD3FF] outline-solid [border-radius:50%_50%_46%_46%/54%_54%_46%_46%] md:h-[110px] md:w-[92px]";

/** One founder: the person row (photo, name, title) at the top, then the description and an optional quote. */
function FounderHalf({ f }: { f: Founder }) {
  return (
    <article className="flex flex-1 flex-col">
      {/* Person row at the top, so both photos and names line up */}
      <div className="flex items-center gap-5">
        <div className={photoShape}>
          {f.photo ? (
            <Image src={f.photo} alt={f.photoAlt} fill sizes="(min-width: 768px) 92px, 80px" className="object-cover object-[center_20%]" />
          ) : (
            <span role="img" aria-label={f.photoAlt} className="absolute inset-0 flex items-center justify-center text-[28px] font-bold text-white">
              {initials(f.name)}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="text-[20px] leading-[26px] font-bold text-[#0B1B3F]">
            {f.displayName}
            {f.displayName !== f.name && <span className="sr-only"> ({f.name})</span>}
          </h3>
          {shown(f.title) && <p className={`${accentFont.className} mt-0.5 text-[19px] leading-[26px] font-semibold text-[#0B1B3F] italic`}>{f.title}</p>}
          {shown(f.tagline) && (
            <p className="mt-0.5 text-[15px] leading-[22px] text-[#475569]">
              {/* "A | B" shows as two lines, so a long tagline never breaks at the "|" */}
              {f.tagline.split("|").map((part, i) => (
                <span key={i} className="block">
                  {part.trim()}
                </span>
              ))}
            </p>
          )}
          {(shown(f.linkedin) || shown(f.email)) && (
            <div className="mt-3 flex gap-2">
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
          )}
        </div>
      </div>

      {shown(f.line) && <p className="mt-5 text-[17px] leading-[1.6] text-[#0B1B3F]">{f.line}</p>}

      {shown(f.quote) && (
        <figure className="mt-6">
          <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0B1B3F] text-white">
            <Quote className="h-5 w-5" />
          </span>
          <blockquote className="mt-4 text-[22px] leading-[1.55] text-[#0B1B3F]">{f.quote}</blockquote>
        </figure>
      )}

    </article>
  );
}

/**
 * "Meet the founders" on the About page: one wide white card, two equal halves
 * split by a dashed line (side by side from 1024px, stacked below).
 * Data from config/team.ts.
 */
export function Founders({ className, headingClass, containerClass }: { className?: string; headingClass: string; containerClass: string }) {
  return (
    <section
      id="founders"
      aria-labelledby="founders-title"
      className={`scroll-mt-[calc(var(--header-h)+16px)] bg-[#F4F8FF] py-12 lg:py-14 ${className ?? ""}`}
    >
      <div className={containerClass}>
        <h2 id="founders-title" className={`${headingClass} text-center`}>
          Meet the founders
        </h2>
        <p className="mx-auto mt-3 max-w-[640px] text-center text-[18px] leading-[1.6] text-[#475569]">
          Two founders, one team. You deal with the people who build your project.
        </p>
        <div className="mt-8 grid rounded-[28px] border border-[#E2E8F0] bg-white p-6 shadow-[0_8px_24px_rgba(11,27,63,0.06)] md:p-9 lg:grid-cols-2">
          {founders.map((f, i) => (
            <Reveal
              key={f.name}
              duration={0.45}
              delay={i * 0.1}
              className={
                i === 0
                  ? "flex flex-col pb-7 lg:pr-10 lg:pb-0"
                  : "flex flex-col border-t border-dashed border-[#CBD5E1] pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
              }
            >
              <FounderHalf f={f} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
