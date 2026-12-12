"use client";

import { useEffect, useRef, useState } from "react";

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/** First-visit intro: a 0°→360° counter, then the brand rings open from the center to reveal the page. Skipped on repeat visits and for reduced motion. */
export function Preloader() {
  const [deg, setDeg] = useState(0);
  const [state, setState] = useState<"show" | "leave" | "gone">("show");
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Repeat visits and reduced motion are hidden by CSS before paint; nothing to animate.
    if (document.documentElement.dataset.intro === "seen" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      sessionStorage.setItem("ender-intro", "1");
    } catch {}
    let start = performance.now();
    let raf = 0;
    const count = (t: number) => {
      const p = Math.min(1, (t - start) / 1400);
      setDeg(Math.round((1 - Math.pow(1 - p, 3)) * 360));
      if (p < 1) raf = requestAnimationFrame(count);
      else {
        setState("leave");
        start = performance.now();
        raf = requestAnimationFrame(open);
      }
    };
    // The hole grows past the screen corners (-25vmax → 150vmax), the rings ride its edge.
    const open = (t: number) => {
      const p = Math.min(1, (t - start) / 1100);
      el.current?.style.setProperty("--r", `${-25 + ease(p) * 175}vmax`);
      if (p < 1) raf = requestAnimationFrame(open);
      else setState("gone");
    };
    raf = requestAnimationFrame(count);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (state === "gone") return null;
  return (
    <div
      ref={el}
      aria-hidden
      className={`preloader fixed inset-0 z-[70] ${state === "leave" ? "pointer-events-none" : ""}`}
      style={{
        ["--r" as string]: "-25vmax",
        background:
          "radial-gradient(circle at 50% 50%, transparent var(--r), #f4f0e8 0 calc(var(--r) + 5vmax), #c9ccff 0 calc(var(--r) + 10vmax), #ffffff 0 calc(var(--r) + 15vmax), #8e9bff 0 calc(var(--r) + 20vmax), #2d2a74 0)",
      }}
    >
      <div className={`flex h-full flex-col justify-between p-5 text-e-cream transition-opacity duration-300 sm:p-8 ${state === "leave" ? "opacity-0" : ""}`}>
        <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-e-lilac/80">
          <span>Ender Lens</span>
          <span>Loading the room</span>
        </div>
        <div className="absolute inset-0 grid place-items-center">
          <span
            className="size-[min(46vw,280px)] rounded-full"
            style={{
              background: `conic-gradient(#8e9bff ${deg}deg, rgb(201 204 255 / 0.15) 0)`,
              mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 0)",
            }}
          />
        </div>
        <div className="flex items-end justify-between">
          <span className="font-display text-[22vw] leading-[0.8] tracking-tight sm:text-[16vw]">
            {deg}
            <span className="text-e-peri">°</span>
          </span>
          <span className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-e-lilac/80">360 · Metro Manila</span>
        </div>
      </div>
    </div>
  );
}
