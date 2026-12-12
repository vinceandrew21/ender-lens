"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(Draggable, ScrollTrigger, useGSAP);

export type Piece = { src: string; label?: string; x: number; y: number; w: number; r: number; tone?: string };

/** Collage board: taped instant photos you can pick up and move. */
export function Wall({ pieces }: { pieces: Piece[] }) {
  const board = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = board.current!;
      const items = gsap.utils.toArray<HTMLElement>("[data-piece]");
      let z = items.length;
      // Set up dragging once the wall scrolls into view: pinned sections above change the page layout
      // after mount, and bounds measured too early would shove pieces out of the board.
      const arm = () => {
        Draggable.create(items, {
          bounds: el,
          zIndexBoost: false,
          onPress() {
            (this.target as HTMLElement).style.zIndex = String(++z);
            gsap.to(this.target, { scale: 1.04, duration: 0.2 });
          },
          onRelease() {
            gsap.to(this.target, { scale: 1, duration: 0.3, ease: "back.out(2)" });
          },
        });
        // Touch: a vertical swipe still scrolls the page; a sideways swipe picks the photo up.
        items.forEach((it) => (it.style.touchAction = "pan-y"));
      };
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: arm });
      // Phone and desktop lay the photos out differently; drop any dragged offsets when the layout switches.
      const layout = matchMedia("(min-width: 640px)");
      const reset = () => {
        gsap.set(items, { x: 0, y: 0 });
        items.forEach((it) => Draggable.get(it)?.update());
      };
      layout.addEventListener("change", reset);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.fromTo(
          items,
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, stagger: 0.06, duration: 0.8, ease: "back.out(1.6)", scrollTrigger: { trigger: el, start: "top 75%", once: true } },
        );
      }
      return () => layout.removeEventListener("change", reset);
    },
    { scope: board },
  );

  return (
    <div ref={board} className="relative grid w-full touch-pan-y grid-cols-3 items-start gap-x-3 gap-y-6 py-6 sm:block sm:h-[820px] sm:py-0" data-cursor="Drag">
      {pieces.map((p, i) => (
        <figure
          key={i}
          data-piece
          // Phones: six photos in a compact three-column pile (middle column dropped a little). Wider screens: scattered by x/y.
          className={`instant relative cursor-grab select-none active:cursor-grabbing sm:absolute sm:left-[var(--x)] sm:top-[var(--y)] sm:w-[var(--w)] ${i % 3 === 1 ? "mt-8 sm:mt-0" : ""} ${i >= 6 ? "hidden sm:block" : ""}`}
          style={{
            ["--w" as string]: `clamp(120px, ${p.w}vw, ${p.w * 14}px)`,
            ["--x" as string]: `min(${p.x}%, 100% - var(--w) - 8px)`,
            ["--y" as string]: `${p.y}%`,
            rotate: `${p.r * 0.6}deg`,
            background: p.tone,
          }}
        >
          <img src={p.src} alt="" draggable={false} className="film pointer-events-none block w-full" />
          {p.label && <figcaption className="mt-2 text-center font-script text-[clamp(14px,1.8vw,28px)] italic leading-none text-e-ink">{p.label}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
