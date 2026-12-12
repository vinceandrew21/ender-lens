"use client";

import { useEffect, useState } from "react";

/** First-visit intro: a 0°→360° counter, then the curtain lifts. Skipped on repeat visits and for reduced motion. */
export function Preloader() {
  const [deg, setDeg] = useState(0);
  const [state, setState] = useState<"show" | "leave" | "gone">("show");

  useEffect(() => {
    // Repeat visits and reduced motion are hidden by CSS before paint; nothing to animate.
    if (document.documentElement.dataset.intro === "seen" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      sessionStorage.setItem("ender-intro", "1");
    } catch {}
    const start = performance.now();
    let raf = 0;
    let timer = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 1400);
      setDeg(Math.round((1 - Math.pow(1 - p, 3)) * 360));
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        setState("leave");
        timer = window.setTimeout(() => setState("gone"), 900);
      }
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);

  if (state === "gone") return null;
  return (
    <div
      aria-hidden
      className={`preloader fixed inset-0 z-[70] flex flex-col justify-between bg-[#111110] p-5 text-[#ece6dc] transition-[clip-path] duration-[900ms] [transition-timing-function:cubic-bezier(.65,0,.35,1)] sm:p-8 ${
        state === "leave" ? "[clip-path:inset(0_0_100%_0)]" : "[clip-path:inset(0_0_0_0)]"
      }`}
    >
      <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
        <span>Ender Lens</span>
        <span>Loading the room</span>
      </div>
      <div className="flex items-end justify-between">
        <span className="font-display text-[22vw] leading-[0.8] tracking-tight sm:text-[16vw]">{deg}°</span>
        <span className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">360 · Metro Manila</span>
      </div>
    </div>
  );
}
