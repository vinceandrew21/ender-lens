"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useGSAP } from "@gsap/react";
import { Tour } from "./tour";
import type { Scene } from "@/lib/api";

gsap.registerPlugin(Draggable, InertiaPlugin, useGSAP);

export type Frame = { src?: string; t: string; live?: boolean };

const mono = "font-mono text-[11px] uppercase leading-[1.45] tracking-[0.14em]";
const sprockets = { ["--sp-bg" as string]: "#0b0b0a", ["--sp-hole" as string]: "#2a2a28" };

/** A roll of film you can throw sideways: drag, flick or trackpad swipe. Snaps to frames and loops forever. */
export function FilmStrip({ frames, scenes }: { frames: Frame[]; scenes: Scene[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const w = wrap.current!;
      const t = track.current!;
      const cells = gsap.utils.toArray<HTMLElement>("[data-frame]", t);
      // Every frame is the same size, so one step is one frame and one lap is frames.length steps.
      const step = () => cells[1].offsetLeft - cells[0].offsetLeft;
      const n = frames.length;
      // The film is drawn twice; x wraps within one lap so it never runs out.
      let frame = 0;
      const render = (x: number) => {
        gsap.set(t, { x: gsap.utils.wrap(-n * step(), 0, x) });
        frame = gsap.utils.wrap(0, n, Math.round(-x / step()));
      };
      const lift = gsap.quickTo(cells, "scale", { duration: 0.3, ease: "power3" });

      // Drag an invisible proxy and map its unbounded x onto the wrapped film.
      const proxy = document.createElement("div");
      const [drag] = Draggable.create(proxy, {
        type: "x",
        trigger: w,
        inertia: true,
        allowNativeTouchScrolling: true,
        // The live 360 frame takes its own drags (to look around).
        clickableTest: (el: Element) => !!el.closest("[data-live]"),
        snap: { x: (v: number) => Math.round(v / step()) * step() },
        onPress: () => lift(0.97),
        onRelease: () => lift(1),
        onDrag() { render(this.x); },
        onThrowUpdate() { render(this.x); },
      });

      // Horizontal trackpad swipes move the film; vertical wheel still scrolls the page.
      const wheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault();
        gsap.set(proxy, { x: drag.x - e.deltaX });
        drag.update();
        render(drag.x);
      };
      w.addEventListener("wheel", wheel, { passive: false });
      // Frames change size with the window; keep the same frame in view.
      const resize = () => {
        gsap.set(proxy, { x: -frame * step() });
        drag.update();
        render(drag.x);
      };
      window.addEventListener("resize", resize);
      return () => {
        w.removeEventListener("wheel", wheel);
        window.removeEventListener("resize", resize);
      };
    },
    { scope: wrap },
  );

  return (
    <div className="bg-[#0b0b0a] py-3">
      <div ref={wrap} className="overflow-hidden" data-cursor="Drag">
        <div ref={track} className="w-max cursor-grab touch-pan-y select-none active:cursor-grabbing">
          <div className="sprockets" style={sprockets} aria-hidden />
          <div className="flex gap-3 px-3">
            {[0, 1].flatMap((lap) =>
              frames.map((f, i) => {
                const n = String(i + 1).padStart(2, "0");
                const live = f.live && lap === 0;
                return (
                  <figure key={`${lap}-${n}`} data-frame aria-hidden={lap === 1 || undefined} className="w-[80vw] shrink-0 sm:w-[46vw] lg:w-[30vw]">
                    <div className="relative aspect-[3/2] overflow-hidden bg-e-panel grain" data-live={live || undefined} data-cursor={live ? "Look around" : undefined}>
                      {live ? (
                        <div className="absolute inset-0"><Tour scenes={scenes} minimal hero className="h-full" /></div>
                      ) : (
                        <img src={f.src ?? scenes[0]?.imageUrl} alt={lap === 0 ? f.t : ""} draggable={false} className="film pointer-events-none absolute inset-0 h-full w-full object-cover" />
                      )}
                    </div>
                    <figcaption className={`mt-2 flex justify-between text-[#e8b04b]/80 ${mono}`}>
                      <span>▸ {n}A</span>
                      <span>{f.t}</span>
                      <span className="hidden sm:inline">ENDER 360</span>
                    </figcaption>
                  </figure>
                );
              }),
            )}
          </div>
          <div className="sprockets mt-2" style={sprockets} aria-hidden />
        </div>
      </div>
    </div>
  );
}
