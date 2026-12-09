import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { visibleProjects } from "@/data/projects";

/**
 * "Recent work": a slim row of the first 3 visible projects (thumbnail + name),
 * each linking to /work. Hidden when there are no visible projects.
 */
export function ProofStrip() {
  const items = visibleProjects.slice(0, 3);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="recent-work" className="py-10 md:py-12">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="recent-work" className="text-xl font-bold text-[#0B1B3F] sm:text-2xl">
            Recent work
          </h2>
          <Link
            href="/work"
            className="inline-flex items-center gap-1.5 rounded-[4px] text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            See all work
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {items.map((p) => (
            <li key={p.id}>
              <Link
                href="/work"
                className="group flex items-center gap-3 rounded-[14px] border border-[#E2E8F0] bg-white p-2.5 pr-4 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-10px_rgba(11,27,63,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-[8px] bg-[#0B1B3F]">
                  <Image src={p.poster} alt="" fill sizes="96px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  {p.category && <span className="block text-xs font-semibold tracking-[0.1em] text-[#1D4ED8] uppercase">{p.category}</span>}
                  <span className="block truncate font-semibold text-[#0B1B3F]">{p.name}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
