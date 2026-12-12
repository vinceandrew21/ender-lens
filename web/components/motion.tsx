"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP);

// One easing for everything, like the reference site.
const EASE = "cubic-bezier(.2,.7,.2,1)";

/**
 * Wires scroll motion from data attributes, so server components only declare intent:
 *  data-rise        headline lines slide up from a mask (siblings stagger)
 *  data-scramble    mono label decodes its text when it enters
 *  data-reveal      image wipes open from the bottom while its <img> settles from 1.2 scale
 *  data-count       number counts up from data-from (keeps prefix/suffix and thousands commas)
 *  data-marquee     row of text slides sideways with the scroll
 *  data-pano        pinned section; its [data-pano-img] pans across, [data-pano-deg] reads 0°→360°
 *  data-skew        big type leans with scroll speed and springs back
 *  data-fill        words light up one by one as the block scrolls through
 *  data-drop="n"    scrapbook cutout lands on the page as you scroll (n = 0..3, later pieces land later)
 *  data-tone="light|dark"  sets the page background as the section crosses the middle of the screen
 *  data-stage       pinned section; its [data-step] children pop in one by one as you scroll ([data-hole] rings open onto it first)
 * Smooth scrolling (Lenis) runs while this component is mounted.
 * Reduced motion: nothing is animated; content is already in its final state.
 */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Only reduced motion is a condition: a breakpoint here would tear down and rebuild every
      // ScrollTrigger mid-resize (phone <-> desktop), which crashes ScrollTrigger's refresh.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);

        const lenis = new Lenis({ lerp: 0.1 });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const skews = q("[data-skew]");
        if (skews.length) {
          const set = gsap.quickTo(skews, "skewY", { duration: 0.6, ease: "power3" });
          ScrollTrigger.create({ onUpdate: (st) => set(gsap.utils.clamp(-6, 6, st.getVelocity() / -400)) });
        }

        q("[data-stage]").forEach((el: HTMLElement) => {
          const steps = el.querySelectorAll<HTMLElement>("[data-step]");
          // Optional [data-hole] (--r/--cy) in the stage: rings over it whose see-through center grows until the stage fills the screen.
          const hole = el.querySelector<HTMLElement>("[data-hole]");
          const open = hole ? 1.2 : 0;
          if (hole) {
            // While the stage scrolls in, keep the rings' center on the bottom edge of the screen (scrub: true, no lag,
            // or a fast scroll leaves the center behind and the rings show mid-screen).
            // --r = --r0 (rise while scrolling in) + --g (growth while pinned): separate vars so the two scrubs never fight.
            gsap.set(hole, { "--g": "0vmax" });
            gsap.fromTo(
              hole,
              { "--cy": "50%", "--r0": "-25vmax" },
              { "--cy": "100%", "--r0": "8vmax", ease: "none", scrollTrigger: { trigger: el, start: "top 50%", end: "top top", scrub: true } },
            );
          }
          // Steps start while the rings are still opening, so there's no idle beat staring at the photo.
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: () => `+=${window.innerHeight * (steps.length * 0.6 + open * 0.7)}`, pin: true, scrub: true, invalidateOnRefresh: true } });
          if (hole) {
            tl.fromTo(hole, { "--g": "0vmax" }, { "--g": "132vmax", duration: open, ease: "power1.out", immediateRender: false }, 0);
          }
          steps.forEach((s, i) => {
            // fromTo with explicit end values: a from() would read a half-finished CSS transition as its target.
            tl.fromTo(s, { yPercent: 40, opacity: 0, scale: 0.85 }, { yPercent: 0, opacity: 1, scale: 1, duration: 1, ease: "back.out(1.6)" }, open * 0.1 + i * 0.45);
          });
          tl.to({}, { duration: 0.6 });
        });

        q("[data-fill]").forEach((el: HTMLElement) => {
          SplitText.create(el, {
            type: "words",
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(self.words, { opacity: 0.18 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 50%", scrub: true } }),
          });
        });

        q("[data-rise]").forEach((el: HTMLElement) => {
          const siblings = Array.from(el.parentElement?.children ?? []).filter((c) => c.hasAttribute("data-rise"));
          const delay = Math.max(0, siblings.indexOf(el)) * 0.09;
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.1,
                ease: EASE,
                stagger: 0.08,
                delay,
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              }),
          });
        });

        q("[data-scramble]").forEach((el: HTMLElement) => {
          const text = (el.dataset.final ??= el.textContent ?? "");
          gsap.to(el, {
            duration: 1,
            scrambleText: { text, chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/", speed: 0.6, revealDelay: 0.15 },
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          });
        });

        q("[data-drop]").forEach((el: HTMLElement) => {
          const n = Number(el.dataset.drop || 0);
          gsap.fromTo(
            el,
            { y: 140, rotation: n % 2 ? -10 : 10, scale: 1.08, opacity: 0 },
            {
              y: 0,
              rotation: 0,
              scale: 1,
              opacity: 1,
              ease: "power3.out",
              // Timed off the whole cutout, so the note below the photo has landed by the time the cutout is in view.
              scrollTrigger: { trigger: el.parentElement, start: `top ${95 - n * 4}%`, end: `top ${55 - n * 5}%`, scrub: 0.6 },
            },
          );
        });

        q("[data-reveal]").forEach((el: HTMLElement) => {
          const img = el.querySelector("img");
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
          tl.from(el, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.3, ease: EASE });
          if (img) tl.from(img, { scale: 1.2, duration: 1.6, ease: EASE }, 0);
        });

        q("[data-count]").forEach((el: HTMLElement) => {
          // Kept on the element: effects can run twice (React dev, matchMedia changes) after the text was zeroed.
          const final = (el.dataset.final ??= el.textContent ?? "");
          // Screen readers get the real figure while the visible number counts up.
          el.setAttribute("aria-label", final);
          const m = final.match(/^(\D*)([\d,]+)(.*)$/);
          if (!m) return;
          const [, pre, num, post] = m;
          const target = Number(num.replace(/,/g, ""));
          const v = { n: Number(el.dataset.from ?? 0) };
          gsap.to(v, {
            n: target,
            duration: 1.6,
            ease: EASE,
            onUpdate: () => (el.textContent = `${pre}${Math.round(v.n).toLocaleString("en-US")}${post}`),
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
          el.textContent = `${pre}${v.n}${post}`;
        });

        // Marquee: the track loops on its own (CSS) and scrolling speeds it up in the scroll direction.
        q("[data-marquee]").forEach((el: HTMLElement) => {
          const loop = gsap.to(el, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
          let reset: gsap.core.Tween | undefined;
          ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            onUpdate: (st) => {
              const v = gsap.utils.clamp(-6, 6, st.getVelocity() / 300);
              loop.timeScale(v || 1);
              reset?.kill();
              reset = gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.15, ease: "power2.out" });
            },
          });
        });

        q("[data-pano]").forEach((el: HTMLElement) => {
          const img = el.querySelector<HTMLElement>("[data-pano-img]");
          const deg = el.querySelector<HTMLElement>("[data-pano-deg]");
          if (!img) return;
          gsap.to(img, {
            // The strip holds the panorama twice, so moving one copy's width is exactly 360°.
            x: () => -img.scrollWidth / 2,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: () => `+=${window.innerHeight * 2}`,
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (st) => deg && (deg.textContent = `${Math.round(st.progress * 360)}°`),
            },
          });
        });

        return () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      });
      // Tone runs with or without motion (it decides text contrast). Created after the pins so positions include them.
      const el = root.current!;
      const tones = gsap.utils.toArray<HTMLElement>("[data-tone]", el).map((sec) =>
        ScrollTrigger.create({
          trigger: sec,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (st) => st.isActive && (el.dataset.toneNow = sec.dataset.tone),
        }),
      );
      return () => {
        tones.forEach((t) => t.kill());
        mm.revert();
      };
    },
    { scope: root },
  );

  // overflow-x-clip: tilted sections widen slightly; clip (unlike hidden) keeps sticky/pinning working.
  return (
    <div ref={root} className="tone overflow-x-clip" data-tone-now="light">
      {children}
    </div>
  );
}
