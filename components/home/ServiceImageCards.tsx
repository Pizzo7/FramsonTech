import Image from "next/image";
import Link from "next/link";
import { serviceCards } from "@/content/business";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { sideFor } from "@/components/motion/reveal-side";
import { cn } from "@/lib/cn";
import { ScrollVideo } from "@/components/ui/ScrollVideo";

/**
 * Home "Our Services" grid, from 768px up (phones get <ServiceStack /> instead).
 * Cards lift and tilt on hover and slide in from alternating sides.
 * The fifth card spans the full width with the image on the left.
 */
export function ServiceImageCards() {
  return (
    <ul className="mt-10 hidden gap-6 md:grid md:grid-cols-2 lg:gap-8">
      {serviceCards.map((item, i) => {
        const wide = i === serviceCards.length - 1 && serviceCards.length % 2 === 1;
        return (
          <li key={item.slug} className={cn(wide && "md:col-span-2")}>
            <Reveal from={sideFor(i)} delay={(i % 2) * 0.08} className="h-full">
              <Card className={cn("group flex h-full flex-col overflow-hidden", wide && "md:grid md:grid-cols-[1.15fr_1fr]")}>
                {/* 16:10 image. On the wide card it fills the left column on a navy background
                    (object-contain, so words in the image are never cropped). */}
                <div className={cn("relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-navy", wide && "md:aspect-auto md:h-full md:min-h-64")}>
                  {item.video ? (
                    <ScrollVideo
                      fill
                      sizes={wide ? "(min-width: 768px) 55vw, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                      src={item.video.src}
                      poster={item.video.poster}
                      label={item.video.label}
                      videoClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    placeholder="blur"
                    blurDataURL={item.image.blurDataURL}
                    sizes={wide ? "(min-width: 768px) 55vw, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                    className={cn(wide ? "object-cover md:object-contain" : "object-cover", "transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100")}
                  />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5 md:p-7">
                  <h3 className="text-xl leading-snug font-bold tracking-tight text-navy sm:text-[1.35rem]">{item.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{item.summary}</p>
                  <ul className="mt-5 space-y-2.5">
                    {item.points.map((p) => (
                      <li key={p} className="flex items-start gap-3 leading-6 text-navy">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
                          <Icon name="check" className="h-3.5 w-3.5" />
                        </span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <Link
                      href={`/services#${item.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-[4px] font-semibold text-brand hover:text-brand-hover"
                    >
                      Learn more<span className="sr-only"> about {item.title}</span>
                      <Icon name="arrow" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </Card>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
