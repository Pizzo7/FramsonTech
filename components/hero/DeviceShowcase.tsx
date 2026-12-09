"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";
import { ScreenAnimation } from "./laptop-demo/ScreenAnimation";

/**
 * Laptop with an animated screen, and a phone overlapping its lower-right
 * corner. Both float gently and tilt slightly in 3D as the mouse moves.
 * Built only with HTML/CSS — no video and no 3D library.
 * Reduced motion: no float, no tilt (the screen shows the finished website).
 */
export function DeviceShowcase() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 80, damping: 18, mass: 0.8 };
  const rotateY = useSpring(useTransform(mx, [-1, 1], [-9, 9]), spring);
  const rotateX = useSpring(useTransform(my, [-1, 1], [6, -6]), spring);

  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  return (
    <div
      className="fade-up relative mx-auto w-full max-w-[40rem] [perspective:1400px]"
      style={{ ["--d" as string]: "200ms" }}
      role="img"
      aria-label="A laptop showing code being written, then turning into a business website, next to a phone showing the Framson Technologies app."
    >
      <motion.div
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative pr-[9%] pb-[7%]"
      >
        {/* Laptop */}
        <div className="animate-float">
          <div className="mx-[7%] rounded-t-[4%_6%] rounded-b-[1%] bg-[#0b1020] p-[2.6%] pb-[3%] shadow-lift">
            <div className="mx-auto mb-[1.6%] h-[0.35rem] w-[0.35rem] rounded-full bg-[#2a3350]" />
            <ScreenAnimation />
          </div>
          {/* Silver base (solid colours) */}
          <div className="relative h-[0.9rem] rounded-b-[45%_100%] border-t border-[#9aa3b1] bg-[#cfd5de] shadow-soft sm:h-[1.15rem]">
            <div className="mx-auto h-[45%] w-[16%] rounded-b-lg bg-[#9aa3b1]" />
          </div>
        </div>

        {/* Phone: sits beside the laptop, overlapping only its lower-right corner */}
        <div className="absolute right-0 bottom-0 w-[21%]" style={{ transform: "translateZ(40px)" }}>
          <div className="animate-float [animation-delay:-2.5s] [animation-duration:5.5s]">
            <div className="[container-type:inline-size] rounded-[18%/8.5%] bg-[#0b1020] p-[5%] shadow-lift">
              <div className="relative flex aspect-[9/19] flex-col items-center justify-center rounded-[14%/6.5%] bg-white px-[8%] text-center text-[calc(100cqw/9)]">
                <span className="absolute top-[3%] h-[3.5%] w-[30%] rounded-full bg-[#0b1020]" />
                <Image src="/brand/logo/framson-mark.svg" alt="" width={48} height={46} unoptimized className="h-auto w-[34%]" />
                <p className="mt-[0.9em] text-[1.25em] leading-[1.1] font-extrabold text-navy">
                  Smarter
                  <br />
                  Solutions.
                </p>
                <span className="mt-[1.2em] rounded-[0.5em] bg-brand px-[1em] py-[0.55em] text-[0.8em] font-semibold whitespace-nowrap text-white">
                  Get Started
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
