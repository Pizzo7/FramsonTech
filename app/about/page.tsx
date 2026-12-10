import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Code, FileText, Globe, LifeBuoy, MessageCircle, Smartphone, Wifi } from "lucide-react";
import { about, filled } from "@/config/about";
import { contactInfo } from "@/config/contact";
import { services, type ServiceId } from "@/config/services";
import { getProduct } from "@/content/business";
import { isFilled, visibleProjects } from "@/data/projects";
import { Reveal } from "@/components/motion/Reveal";
import { ContactCta } from "@/components/site/ContactCta";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "About",
  description: about.intro,
  alternates: { canonical: "/about" },
};

const ICONS: Record<ServiceId, typeof Globe> = {
  websites: Globe,
  "web-apps": Code,
  "mobile-apps": Smartphone,
  networking: Wifi,
  "it-support": LifeBuoy,
};

const container = "mx-auto w-full max-w-[1100px] px-5 md:px-8";
/** 40px between sections on phones, 64px on desktop. */
const section = "mt-10 lg:mt-16";
const h2 = "text-[26px] leading-tight font-bold text-[#0B1B3F] sm:text-3xl";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]";
const button = cn(
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border px-6 font-semibold transition-colors duration-150 motion-reduce:transition-none",
  focus,
);
const outline = cn(button, "border-[#0B1B3F] bg-white text-[#0B1B3F] hover:bg-[#F4F8FF]");
const liftCard =
  "rounded-2xl border border-[#E2E8F0] bg-white transition-[transform,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_12px_28px_-12px_rgba(11,27,63,0.22)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0";

/** About page. All wording comes from config/about.ts. */
export default function AboutPage() {
  const { whoWeAre: who, founder } = about;
  const paragraphs = who.paragraphs.filter(filled);
  const principles = who.principles.filter(filled);
  const photo = filled(about.teamPhoto) ? about.teamPhoto : null;
  const recent = visibleProjects.slice(0, 3);

  const cv = getProduct("cv")!;
  const offers = [
    ...services.map((s) => ({ name: s.name, text: s.card.summary, href: `/services#${s.id}`, Icon: ICONS[s.id] })),
    { name: cv.name, text: cv.summary, href: cv.href, Icon: FileText },
  ];
  const names = founder.name.trim().split(/\s+/);
  const initials = `${names[0][0]}${names.at(-1)![0]}`;

  return (
    <>
      {/* 1. Intro */}
      <section aria-labelledby="about-title" className="pt-[calc(var(--header-h)+40px)] md:pt-[calc(var(--header-h)+48px)] lg:pt-[calc(var(--header-h)+56px)]">
        <div className={cn(container, "text-center")}>
          {filled(about.label) && <p className="text-[13px] font-semibold tracking-[0.08em] text-[#1D4ED8] uppercase">{about.label}</p>}
          <h1 id="about-title" className="mx-auto mt-3 max-w-[760px] text-[30px] leading-[1.15] font-bold tracking-tight text-balance text-[#0B1B3F] md:text-[40px]">
            {about.heading}
          </h1>
          {filled(about.intro) && <p className="mx-auto mt-4 max-w-[640px] text-lg leading-relaxed text-pretty text-[#475569]">{about.intro}</p>}
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/contact" className={cn(button, "border-[#0B1B3F] bg-[#0B1B3F] text-white hover:border-[#16294f] hover:bg-[#16294f]")}>
              Start a Project
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            {recent.length > 0 && (
              <Link href="/work" className={outline}>
                See our work
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 2. Who we are: two columns with a team photo, one centred column without */}
      {paragraphs.length > 0 && (
        <section aria-labelledby="who-title" className={section}>
          <div className={cn(container, photo && "grid gap-8 lg:grid-cols-2 lg:items-stretch lg:gap-12")}>
            <Reveal duration={0.3} className={cn(!photo && "mx-auto max-w-[760px]")}>
              <h2 id="who-title" className={h2}>
                {who.heading}
              </h2>
              {paragraphs.map((p) => (
                <p key={p} className="mt-4 text-[17px] leading-[1.7] text-[#475569]">
                  {p}
                </p>
              ))}
              {principles.length > 0 && (
                <ul className="mt-6 space-y-3">
                  {principles.map((p) => (
                    <li key={p} className="flex items-start gap-3 font-medium text-[#0B1B3F]">
                      <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" strokeWidth={2.5} />
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
            {photo && (
              <Reveal duration={0.3} delay={0.08} className="h-full">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-[#0B1B3F] lg:aspect-auto lg:h-full lg:min-h-80">
                  <Image src={photo} alt="The Framson Technologies team" fill sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" />
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* 3. What we do */}
      <section aria-labelledby="what-title" className={section}>
        <div className={container}>
          <h2 id="what-title" className={cn(h2, "text-center")}>
            What we do
          </h2>
          <ul className="mt-8 grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map(({ name, text, href, Icon }, i) => (
              <li key={name}>
                <Reveal duration={0.3} delay={(i % 3) * 0.08} className="h-full">
                  <Link href={href} className={cn("group block h-full rounded-2xl", focus)}>
                    <div className={cn(liftCard, "flex h-full flex-col p-6")}>
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#1D4ED8]">
                        <Icon aria-hidden="true" className="h-6 w-6" />
                      </span>
                      <h3 className="mt-4 text-lg leading-snug font-bold text-[#0B1B3F]">{name}</h3>
                      <p className="mt-2 leading-relaxed text-[#475569]">{text}</p>
                      <span className="mt-auto flex items-center gap-1.5 pt-4 font-semibold text-[#1D4ED8]">
                        Learn more<span className="sr-only"> about {name}</span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Founder */}
      {filled(founder.bio) && (
        <section aria-labelledby="founder-title" className={section}>
          <div className={container}>
            <h2 id="founder-title" className={cn(h2, "text-center")}>
              Meet the founder
            </h2>
            <Reveal duration={0.3} className="mx-auto mt-8 max-w-[900px]">
              <div className="flex flex-col items-center gap-6 rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center md:flex-row md:items-start md:gap-8 md:text-left">
                {filled(founder.photo) ? (
                  <div className="relative h-[140px] w-[140px] shrink-0 overflow-hidden rounded-[20px] bg-[#0B1B3F]">
                    <Image src={founder.photo} alt={`${founder.name}, ${founder.role}`} fill sizes="140px" className="object-cover" />
                  </div>
                ) : (
                  <span aria-hidden="true" className="flex h-[140px] w-[140px] shrink-0 items-center justify-center rounded-full bg-[#0B1B3F] text-4xl font-bold text-white">
                    {initials}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="text-[22px] leading-tight font-bold text-[#0B1B3F]">{founder.name}</h3>
                  {filled(founder.role) && <p className="mt-1 text-[15px] font-semibold text-[#1D4ED8]">{founder.role}</p>}
                  <p className="mt-3 leading-[1.7] text-[#475569]">{founder.bio}</p>
                  <a href={contactInfo.whatsapp.href} target="_blank" rel="noopener noreferrer" className={cn(outline, "mt-5")}>
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    Message {names[0]} on WhatsApp
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 5. Recent work (pictures only, no video here) */}
      {recent.length > 0 && (
        <section aria-labelledby="recent-title" className={section}>
          <div className={container}>
            <h2 id="recent-title" className={cn(h2, "text-center")}>
              Recent work
            </h2>
            <ul className="mt-8 grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((p, i) => (
                <li key={p.id}>
                  <Reveal duration={0.3} delay={i * 0.08} className="h-full">
                    <Link href="/work" className={cn("group block h-full rounded-2xl", focus)}>
                      <div className={cn(liftCard, "h-full overflow-hidden")}>
                        <div className="relative aspect-video bg-[#0B1B3F]">
                          <Image
                            src={p.poster}
                            alt={`${p.name} screens`}
                            fill
                            sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw"
                            className="object-cover"
                            style={{ objectPosition: p.thumbPosition ?? "center top" }}
                          />
                        </div>
                        <div className="p-5">
                          <h3 className="text-lg font-bold text-[#0B1B3F]">{p.name}</h3>
                          {isFilled(p.description) && <p className="mt-1 line-clamp-2 text-[15px] leading-normal text-[#475569]">{p.description}</p>}
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-center">
              <Link href="/work" className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-sm font-semibold text-[#1D4ED8] underline-offset-4 hover:underline", focus)}>
                See all work
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* 6. Call to action (its own padding gives the space above; it must stay the last element) */}
      <ContactCta heading={about.closing.heading} text={about.closing.text} />
    </>
  );
}
