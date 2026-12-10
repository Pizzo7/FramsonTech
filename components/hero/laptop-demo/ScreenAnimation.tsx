"use client";

import { useMediaQuery } from "@/lib/use-browser";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CodeEditor } from "./CodeEditor";
import { DemoSite } from "./DemoSite";
import { DEMO_CODE, DEMO_FILE_NAME } from "./demo-code";
import s from "./demo.module.css";

/**
 * The laptop screen animation. One loop is about 12 seconds:
 *   1. code is typed            (TYPE_START → TYPE_END)
 *   2. code fades into the site (TO_SITE)
 *   3. the site scrolls down    (SCROLL)
 *   4. fades back to the code   (TO_CODE → LOOP)
 * Change the timings below (in seconds) to speed up or slow down.
 */
const LOOP = 12;
const TYPE_START = 0.4;
const TYPE_END = 4.8;
const TO_SITE: [number, number] = [5.2, 5.9];
const SCROLL: [number, number] = [6.3, 10.9];
const TO_CODE: [number, number] = [11.3, 12];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const progress = (t: number, [a, b]: [number, number]) => clamp01((t - a) / (b - a));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function ScreenAnimation() {
  // Hydration-safe: false on the server and first render, then the real setting.
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const screenRef = useRef<HTMLDivElement>(null);
  const siteRef = useRef<HTMLDivElement>(null);
  const tRef = useRef(0);
  const [t, setT] = useState(0);
  const [visible, setVisible] = useState(false);
  const [maxScroll, setMaxScroll] = useState(0);

  // How far the demo site can scroll (re-measured when the screen resizes).
  useLayoutEffect(() => {
    const screen = screenRef.current;
    const site = siteRef.current;
    if (!screen || !site) return;
    const measure = () => setMaxScroll(Math.max(0, site.scrollHeight - screen.clientHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(screen);
    return () => ro.disconnect();
  }, []);

  // Only animate while the laptop is on screen.
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The clock. Browsers also pause this automatically in background tabs.
  useEffect(() => {
    if (reduce || !visible) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      tRef.current = (tRef.current + Math.min(0.1, (now - last) / 1000)) % LOOP;
      last = now;
      setT(tRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce, visible]);

  // Reduced motion: show the finished website, no animation.
  const siteOpacity = reduce ? 1 : t < TO_CODE[0] ? progress(t, TO_SITE) : 1 - progress(t, TO_CODE);
  const scroll = reduce ? 0 : t >= TO_CODE[0] ? maxScroll : easeInOut(progress(t, SCROLL)) * maxScroll;
  const typed = reduce ? DEMO_CODE.length : Math.floor(progress(t, [TYPE_START, TYPE_END]) * DEMO_CODE.length);
  // Show an empty editor while fading back, so it starts typing fresh.
  const typedShown = t >= TO_CODE[0] ? 0 : typed;

  return (
    <div className={s.screenFrame}>
    <div ref={screenRef} className={s.screen}>
      <div className={s.layer} style={{ opacity: 1 - siteOpacity }} aria-hidden="true">
        <CodeEditor code={DEMO_CODE} fileName={DEMO_FILE_NAME} typed={typedShown} />
      </div>
      <div
        className={s.layer}
        style={{ opacity: siteOpacity, transform: `scale(${0.97 + 0.03 * siteOpacity})` }}
        aria-hidden="true"
      >
        <div ref={siteRef} style={{ transform: `translate3d(0, ${-scroll}px, 0)` }}>
          <DemoSite />
        </div>
      </div>
    </div>
    </div>
  );
}
