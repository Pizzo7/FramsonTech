"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Sticky text tabs under the header. The tab for the section currently in
 * view gets a blue underline. Swipe sideways on mobile (scrollbar hidden).
 */
export function ServiceTabs({ tabs }: { tabs: { id: string; label: string }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const listRef = useRef<HTMLUListElement>(null);

  // Scroll-spy: the section crossing the area just under the tabs is "in view".
  useEffect(() => {
    const sections = tabs.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: 0 },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [tabs]);

  // Keep the active tab visible in the strip on small screens (without moving the page).
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!list || !tab) return;
    const left = tab.offsetLeft - 20;
    const right = tab.offsetLeft + tab.offsetWidth + 20 - list.clientWidth;
    if (list.scrollLeft > left) list.scrollTo({ left, behavior: "smooth" });
    else if (list.scrollLeft < right) list.scrollTo({ left: right, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Services on this page" className="sticky top-[var(--header-h)] z-30 border-b border-line bg-white">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <ul
          ref={listRef}
          className="-mb-px flex gap-7 overflow-x-auto [scrollbar-width:none] md:gap-9 [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((t) => (
            <li key={t.id} className="shrink-0">
              <a
                href={`#${t.id}`}
                data-tab={t.id}
                aria-current={active === t.id ? "true" : undefined}
                className={cn(
                  "block border-b-2 py-4 text-[0.95rem] font-medium whitespace-nowrap transition-colors duration-150",
                  active === t.id ? "border-brand text-brand" : "border-transparent text-muted hover:text-navy",
                )}
              >
                {t.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
