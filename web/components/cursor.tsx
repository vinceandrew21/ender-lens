"use client";

import { useEffect, useRef, useState } from "react";

/** Small dot that follows the pointer and shows a label over elements with data-cursor="Label". Desktop only. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = dot.current!;
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      el.style.opacity = "1";
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
      setLabel(t?.dataset.cursor ?? "");
    };
    const leave = () => (el.style.opacity = "0");
    raf = requestAnimationFrame(loop);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden
      className={`pointer-events-none fixed left-0 top-0 z-[60] hidden place-items-center rounded-full bg-[#f3eee6] font-mono text-[10px] uppercase tracking-[0.18em] text-[#1d1b18] opacity-0 mix-blend-difference transition-[width,height] duration-300 [transition-timing-function:cubic-bezier(.2,.7,.2,1)] lg:grid ${
        label ? "h-20 w-20" : "h-2.5 w-2.5"
      }`}
    >
      {label && <span className="mix-blend-normal">{label}</span>}
    </div>
  );
}
