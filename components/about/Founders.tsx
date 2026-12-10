import Image from "next/image";
import { Mail } from "lucide-react";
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
const iconLink = `inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] text-[#0B1B3F] transition-colors duration-150 hover:bg-[#F4F8FF] hover:text-[#1D4ED8] motion-reduce:transition-none ${focus}`;

/**
 * "Meet the founders" on the About page: two equal cards, side by side from
 * 640px, stacked on phones. Data from config/founders.ts.
 */
export function Founders({ className, headingClass }: { className?: string; headingClass: string }) {
  return (
    <section id="founders" aria-labelledby="founders-title" className={`scroll-mt-[calc(var(--header-h)+16px)] ${className ?? ""}`}>
      <div className="mx-auto w-full max-w-[1100px] px-5 md:px-8">
        <h2 id="founders-title" className={`${headingClass} text-center`}>
          Meet the founders
        </h2>
        <p className="mx-auto mt-3 max-w-[560px] text-center text-[17px] leading-[1.6] text-[#475569]">
          Two founders, one team. You deal with the people who build your project.
        </p>
        <ul className="mx-auto mt-8 grid max-w-[760px] gap-8 sm:grid-cols-2 sm:gap-6">
          {founders.map((f, i) => (
            <li key={f.name}>
              <Reveal duration={0.4} delay={i * 0.08} className="h-full">
                <article className="flex h-full flex-col">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-[#0B1B3F]">
                    {f.photo ? (
                      <Image
                        src={f.photo}
                        alt={f.photoAlt}
                        fill
                        sizes="(min-width: 640px) 368px, 100vw"
                        className="object-cover object-[center_20%]"
                      />
                    ) : (
                      <span role="img" aria-label={f.photoAlt} className="absolute inset-0 flex items-center justify-center text-6xl font-bold tracking-wide text-white">
                        {initials(f.name)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-5 text-[22px] leading-7 font-bold text-[#0B1B3F]">{f.displayName}</h3>
                  {shown(f.title) && <p className="mt-1 text-[15px] leading-[22px] font-semibold text-[#1D4ED8]">{f.title}</p>}
                  {shown(f.line) && <p className="mt-2 leading-6 text-[#475569]">{f.line}</p>}
                  {(shown(f.linkedin) || shown(f.email)) && (
                    <div className="mt-4 flex gap-2">
                      {shown(f.linkedin) && (
                        <a href={f.linkedin} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label={`${f.name} on LinkedIn (opens in a new tab)`}>
                          <LinkedinIcon className="h-[18px] w-[18px]" />
                        </a>
                      )}
                      {shown(f.email) && (
                        <a href={`mailto:${f.email}`} className={iconLink} aria-label={`Email ${f.name}`}>
                          <Mail aria-hidden="true" className="h-[18px] w-[18px]" />
                        </a>
                      )}
                    </div>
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
