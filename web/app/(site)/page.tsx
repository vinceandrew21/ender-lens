/* eslint-disable @next/next/no-img-element */
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { FACEBOOK, MESSENGER, PHONE } from "@/components/brand";
import { MotionRoot } from "@/components/motion";
import { Preloader } from "@/components/preloader";
import { Wall, type Piece } from "@/components/wall";
import { FilmStrip, type Frame } from "@/components/film-strip";
import { getJson, type PortfolioItem, type Tour as TourData } from "@/lib/api";
import { photobooth, photoboothIncludes, spaces } from "@/lib/services";

const mono = "font-mono text-[11px] uppercase leading-[1.45] tracking-[0.14em]";
const label = (n: string, text: string, tone = "bg-e-ink text-[#ece6dc]") => (
  <div className={`flex h-9 items-center gap-3 px-3 ${tone} ${mono}`}>
    <span className="opacity-60">{n}</span>
    <span className="font-semibold">{text}</span>
  </div>
);


const faqs = [
  { q: "How much does a 360 tour cost?", a: "Tours and real estate photos are quoted by floor area. Book a call and we'll send a quote." },
  { q: "What's in a photobooth package?", a: "Two hours of unlimited prints, free layout design with one revision, sanitized props, and free transport within Metro Manila, Rizal and Bulacan. Extensions are ₱800 per hour." },
  { q: "Do buyers need an app to see a tour?", a: "No. The tour opens in the browser on any phone or computer." },
  { q: "Can I post the tour on my listing?", a: "Yes: a share link, a QR code for flyers and an embed code for websites you control. Some listing sites strip outside links, so the share link works best in posts and messages." },
  { q: "Will my address be public?", a: "No. Tour pages are private by default, the address is never shown, and homes only appear in our work with permission." },
];

// All homepage data loads in one boundary, so the motion engine starts on a fully hydrated page.
export default function Home() {
  return (
    <>
      <Preloader />
      <Suspense fallback={<section className="h-[100svh] bg-paper" />}>
        <HomeContent />
      </Suspense>
    </>
  );
}

async function HomeContent() {
  const items = (await getJson<PortfolioItem[]>("/api/public/portfolio")) ?? [];
  const [first, second] = await Promise.all(items.slice(0, 2).map((i) => getJson<TourData>(`/api/public/portfolio/${i.slug}`)));
  const tourCover = first?.coverUrl ?? "/showcase/event-3.webp";
  // Real estate stills from the demo tours; showcase photos stand in if the API is down.
  const homes = [...(second?.photos ?? []), ...(first?.photos ?? [])].map((p) => p.url);
  const home = (i: number, fallback: string) => homes[i] ?? fallback;
  const frames: Frame[] = [
    { src: "/showcase/strip-2.webp", t: "Photobooth" },
    { src: home(0, tourCover), t: "Real estate" },
    { live: true, t: "Live 360 tour" },
    { src: "/showcase/event-1.webp", t: "Events" },
    { src: home(2, tourCover), t: "Bedroom" },
    { src: "/showcase/strip-4.webp", t: "Prints" },
    { src: home(5, tourCover), t: "Bathroom" },
    { src: "/showcase/event-4.webp", t: "Baptism" },
    { src: "/showcase/strip-1.webp", t: "Strips" },
    { src: home(3, tourCover), t: "Dining" },
    { src: "/showcase/event-2.webp", t: "Candids" },
    { src: "/showcase/strip-3.webp", t: "Magnets" },
  ];
  const steps = [
    { n: "01", title: "Book a call", tag: "Day 0", img: home(0, tourCover), body: "Send the address, floor area and number of rooms. We confirm a date and send a quote." },
    { n: "02", title: "We shoot", tag: "One visit", img: home(1, tourCover), body: "Bright, straight photos of every room, plus a 360 capture from each spot." },
    { n: "03", title: "We edit", tag: "Studio", img: first?.scenes[0]?.imageUrl ?? tourCover, body: "Colors and lines corrected, rooms stitched and linked into one tour you can walk through." },
    { n: "04", title: "You list it", tag: "Delivered", img: home(4, tourCover), body: "One private link with photos, tour and floor plan. Post it on listings, send it to buyers, or print the QR on flyers." },
  ];
  const pieces: Piece[] = [
    { src: "/showcase/strip-2.webp", x: 4, y: 6, w: 13, r: -6 },
    { src: "/showcase/event-1.webp", x: 22, y: 2, w: 22, r: 3, label: "Baptism · Pasig" },
    { src: tourCover, x: 50, y: 8, w: 20, r: -3, label: "360 tour" },
    { src: "/showcase/strip-1.webp", x: 76, y: 3, w: 12, r: 7 },
    { src: "/showcase/event-3.webp", x: 8, y: 50, w: 20, r: 4 },
    { src: "/showcase/strip-3.webp", x: 33, y: 44, w: 12, r: -8, label: "Strips" },
    { src: second?.coverUrl ?? "/showcase/event-2.webp", x: 50, y: 52, w: 19, r: 6, label: "Real estate" },
    { src: "/showcase/strip-4.webp", x: 76, y: 46, w: 12, r: -4 },
  ];

  return (
    <MotionRoot>
      {/* ---------------- Hero: a film contact sheet ---------------- */}
      <section className="bg-paper text-ink">
        <div className="grid gap-6 px-4 pb-6 pt-10 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <h1 className="caps text-[16vw] lg:text-[9.2vw]" data-skew>
            Ender <span className="text-e-indigo">360 tours</span> &amp; photobooth
          </h1>
          <div className="max-w-sm space-y-5 lg:pb-3">
            <p className="text-lg leading-snug text-ink/80">
              We photograph homes so buyers can walk through them online, and bring a photobooth to your party. Metro Manila, Bulacan and Rizal.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/book" className="caps bg-e-peri px-5 py-3 text-xl text-e-ink transition-colors hover:bg-e-lilac">Book a call</Link>
              <Link href="/#services" className="caps border-2 border-ink/60 px-5 py-3 text-xl transition-colors hover:bg-ink hover:text-paper">Our services</Link>
            </div>
          </div>
        </div>

        {/* Contact sheet: a roll of film you can drag through. */}
        <FilmStrip frames={frames} scenes={first?.scenes ?? []} />

        <div className={`grid grid-cols-2 gap-4 px-4 py-4 text-ink sm:px-8 lg:grid-cols-4 ${mono}`}>
          <span>[ Photo studio ]</span>
          <span>Metro Manila · Bulacan · Rizal</span>
          <span className="hidden lg:block">Homes · parties · baptisms</span>
          <Link href="/#services" className="text-right hover:text-deep">Scroll ↓</Link>
        </div>
      </section>

      {/* ---------------- Intro band ---------------- */}
      <section className="bg-paper px-4 py-24 text-ink sm:px-8 sm:py-32" data-tone="light">
        <div className="mx-auto max-w-[1440px]">
          <p className={`${mono} text-ink`} data-scramble>[ Who we are ]</p>
          <h2 className="caps mt-8 text-[11vw] lg:text-[6.2vw]" data-skew data-fill>
            We photograph homes <Chip src={first?.scenes[0]?.imageUrl ?? tourCover} pano /> so buyers can walk through every room <Chip src={home(1, tourCover)} /> from anywhere.{" "}
            <span className="text-deep">And we bring the booth <Chip src="/showcase/strip-2.webp" /> to your party.</span>
          </h2>
          <dl className="mt-20 grid gap-8 border-t border-ink/15 pt-8 sm:grid-cols-3">
            {[
              { v: "360°", k: "Every room, all the way around" },
              { v: "2 hrs", k: "Of unlimited booth prints" },
              { v: "3", k: "Areas: Metro Manila, Bulacan, Rizal" },
            ].map((f) => (
              <div key={f.k}>
                <dt className="caps text-7xl text-deep sm:text-8xl" data-count>{f.v}</dt>
                <dd className={`mt-3 text-ink ${mono}`}>{f.k}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------- Services: a clean scrapbook of cutouts ---------------- */}
      <section id="services" className="scroll-mt-16 overflow-hidden bg-paper px-4 pb-6 pt-20 text-ink sm:px-8" data-tone="dark">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-end justify-between gap-4">
            <h2 className="caps text-[16vw] sm:text-[10vw] lg:text-[7vw]" data-rise>What we do</h2>
            <p className={`text-right ${mono}`}>(3) Services<br />Pick one or all</p>
          </div>
          <div className="mt-16 grid gap-x-10 gap-y-24 md:grid-cols-3">
            {[
              { n: "01", ticket: "360 tours", tone: "bg-e-indigo text-[#ece6dc]", tilt: "-rotate-3", img: home(0, tourCover), title: "360 tours & real estate photos", body: "Bright photos of every room plus an interactive 360 tour buyers open from a link. Floor plan add-on available.", price: "Quoted by floor area", href: "/#tour", sticker: <span className="grid size-24 place-items-center rounded-full bg-e-peri font-mono text-[11px] font-semibold uppercase leading-tight text-e-ink shadow-lg">360°<br />every<br />room</span> },
              { n: "02", ticket: "Photobooth", tone: "bg-e-ink text-[#ece6dc]", tilt: "rotate-2", img: "/showcase/strip-2.webp", title: "Event photobooth", body: "Unlimited prints for 2 hours, a layout designed for your event, sanitized props and free transport.", price: "From ₱2,999", href: "/#photobooth", sticker: <span className="caps block rotate-[-8deg] bg-e-lilac px-3 py-2 text-2xl text-e-ink shadow-lg">2 hrs unlimited</span> },
              { n: "03", ticket: "Coverage", tone: "bg-e-peri text-e-ink", tilt: "-rotate-2", img: "/showcase/event-1.webp", title: "Event photo coverage", body: "Candid and group photos of the day, shared with you online after the event.", price: "Ask for a quote", href: "/book", sticker: <span className="block rounded-full bg-white px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-widest text-e-ink shadow-lg"><span className="text-red-600">●</span> Rec</span> },
            ].map((s, i) => (
              <article key={s.n} className={`relative ${i === 1 ? "md:mt-24" : ""}`}>
                <div className={`drop-shadow-[0_18px_28px_rgba(0,0,0,0.22)] ${s.tilt}`} data-drop="0">
                  <div className="stamp">
                    <img src={s.img} alt="" loading="lazy" className="film aspect-[4/3] w-full object-cover md:aspect-[4/5]" />
                  </div>
                </div>
                <p className={`ticket caps absolute -left-3 -top-6 rotate-[-5deg] px-5 py-3 text-3xl shadow-lg ${s.tone}`} data-drop="1">
                  <span className="mr-2 font-mono text-[11px] font-normal opacity-70">{s.n}</span>{s.ticket}
                </p>
                <div className="absolute -right-3 top-[38%]" data-drop="2">{s.sticker}</div>
                <Link href={s.href} className="group relative -mt-14 ml-6 block rotate-[1.5deg] bg-[#fbf8f1] p-5 text-e-ink shadow-xl" data-drop="3" data-cursor="More">
                  <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-3deg] bg-e-lilac/80" aria-hidden />
                  <p className="caps text-4xl">{s.title}</p>
                  <p className="mt-3 leading-snug text-e-ink/75">{s.body}</p>
                  <p className={`mt-4 flex items-center justify-between border-t border-dashed border-e-ink/30 pt-3 ${mono}`}>
                    {s.price}
                    <span className="text-base transition group-hover:translate-x-1">→</span>
                  </p>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Photobooth staged pin ---------------- */}
      {/* The closing line sits on cream; rings rise under it, cover it, and their growing center (clip-path) opens onto the stage. */}
      <section id="photobooth" className="relative h-svh scroll-mt-16 overflow-hidden bg-e-ink" data-stage>
        {/* The vars live on this wrapper, not the section: pinning rewrites the pinned element's inline style. */}
        <div className="absolute inset-0" style={{ ["--r0" as string]: "8vmax", ["--g" as string]: "142vmax", ["--r" as string]: "calc(var(--r0) + var(--g))", ["--cy" as string]: "100%" }} data-hole>
        <p className="caps absolute inset-x-4 top-[18%] text-center text-[13vw] leading-[0.85] text-[#ece6dc] motion-reduce:hidden lg:text-[7vw]" aria-hidden>
          Pick one.<br /><span className="text-e-peri">Or all three.</span>
        </p>
        <div
          className="pointer-events-none absolute inset-0 z-10 motion-reduce:hidden"
          style={{ background: "radial-gradient(circle at 50% var(--cy), transparent var(--r), #8e9bff 0 calc(var(--r) + 5vmax), #2d2a74 0 calc(var(--r) + 10vmax), #ffffff 0 calc(var(--r) + 15vmax), #c9ccff 0 calc(var(--r) + 20vmax), #f4f0e8 0 calc(var(--r) + 25vmax), transparent 0)" }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-e-ink" style={{ clipPath: "circle(max(0px, var(--r)) at 50% var(--cy))" }}>
        <div className="absolute inset-0 grain">
          <img src="/showcase/event-3.webp" alt="" className="film h-full w-full object-cover opacity-80" />
        </div>
        <div className="relative mx-auto h-full max-w-[1440px] p-4 sm:p-8">
          <p className="caps absolute left-[4%] top-[10%] rotate-[-4deg] bg-e-peri px-4 py-2 text-[11vw] sm:top-[12%] text-e-ink sm:text-7xl" data-step="-2">2 hrs unlimited</p>
          <div className="receipt absolute left-[4%] top-[22%] w-[min(88vw,400px)] rotate-[-2deg] p-4 font-mono text-[11px] sm:top-[28%] sm:rotate-[-3deg] sm:p-5 sm:text-[12px] uppercase text-e-ink drop-shadow-2xl" data-step="-1">
            <p className="text-center">*** Ender Photobooth ***</p>
            <p className="mt-1 text-center text-e-ink/60">Print order · per event</p>
            <div className="my-3 border-t border-dashed border-e-ink/50" />
            {photobooth.map((p) => (
              <div key={p.name} className="space-y-1 py-1">
                <p className="flex justify-between"><span>{p.name} · 2 hrs</span><span className="caps text-3xl text-e-indigo">{p.price}</span></p>
                <p className="flex justify-between text-e-ink/60"><span>All magnetic</span><span>{p.alt.price}</span></p>
              </div>
            ))}
            <div className="my-3 border-t border-dashed border-e-ink/50" />
            <p className="flex justify-between"><span>Layout design</span><span>Free</span></p>
            <p className="flex justify-between"><span>Props</span><span>Free</span></p>
            <p className="flex justify-between"><span>Transport*</span><span>Free</span></p>
            <p className="mt-3 text-e-ink/60">* Metro Manila · Rizal · Bulacan</p>
            <p className="mt-3 text-center tracking-[0.4em]">||| || ||| | ||</p>
          </div>
          <figure className="instant absolute bottom-[15%] right-[4%] w-[30vw] max-w-[230px] rotate-[6deg] sm:bottom-[8%] sm:right-[6%] sm:w-[38vw]" data-step="2">
            <img src="/showcase/strip-1.webp" alt="" className="film block w-full" />
            <figcaption className="caps mt-2 text-center text-base text-e-ink sm:mt-3 sm:text-2xl">Unlimited prints</figcaption>
          </figure>
          <Link href="/book" className="caps absolute bottom-[10%] left-[4%] rotate-[2deg] bg-e-cream px-6 py-4 text-3xl sm:bottom-[10%] text-e-ink shadow-xl transition-colors hover:bg-e-lilac sm:text-4xl" data-step="1">
            Book the booth →
          </Link>
        </div>
        </div>
        </div>
      </section>

      {/* ---------------- Packages: fixed cream (not a tone section) so it is already light as it scrolls in ---------------- */}
      <section className="bg-e-cream px-4 py-20 text-e-ink sm:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-end justify-between gap-4">
            <h2 className="caps text-[14vw] sm:text-[9vw] lg:text-[6vw]" data-rise>Photobooth packages</h2>
            <p className={`text-right ${mono}`}>[ Per event ]</p>
          </div>
          <div className="mt-10 grid border-t-2 border-e-ink md:grid-cols-2">
            {photobooth.map((p, i) => (
              <div key={p.name} className={`grid grid-cols-2 gap-4 border-b-2 border-e-ink py-8 ${i === 0 ? "md:border-r-2 md:pr-8" : "md:pl-8"}`}>
                <div>
                  <p className={mono}>{p.name} package</p>
                  <p className="caps mt-2 text-7xl text-e-indigo sm:text-8xl" data-count>{p.price}</p>
                  <p className={`${mono} mt-3 text-e-ink/65`}>{p.detail}</p>
                </div>
                <div className="self-end text-right">
                  <p className="caps text-4xl" data-count>{p.alt.price}</p>
                  <p className={`${mono} mt-2 text-e-ink/65`}>{p.alt.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <ul className={`mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3 ${mono}`}>
            {photoboothIncludes.map((x) => (
              <li key={x}>[ {x} ]</li>
            ))}
          </ul>
        </div>
      </section>

      <div className="sprockets" style={{ ["--sp-bg" as string]: "#8e9bff", ["--sp-hole" as string]: "#111110" }} aria-hidden />

      {/* ---------------- 360 pano ---------------- */}
      <Pano tour={second ?? first} />

      {/* ---------------- Properties detail ---------------- */}
      <section id="tour" className="scroll-mt-16 bg-e-indigo px-4 py-20 text-[#ece6dc] sm:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-end justify-between gap-4">
            <h2 className="caps text-[14vw] sm:text-[9vw] lg:text-[6vw]" data-rise>For properties</h2>
            <p className={`text-right ${mono}`}>[ One visit, one private link ]</p>
          </div>
          <ul className="mt-10 grid border-t border-white/20 sm:grid-cols-2 lg:grid-cols-4">
            {spaces.map((s) => (
              <li key={s.n} className="flex min-h-64 flex-col justify-between gap-6 border-b border-white/20 p-4 sm:border-r">
                <span className={`${mono} opacity-60`}>{s.n}</span>
                <div>
                  <p className="caps text-4xl">{s.title}</p>
                  <p className="mt-3 text-white/75">{s.body}</p>
                  <p className={`${mono} mt-4 text-e-peri`}>{s.price}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- How it works (agenda): the page turns dark as it arrives ---------------- */}
      <section className="bg-paper pb-10 text-ink" data-tone="dark">
        <div className="px-4 pt-20 sm:px-8">
          <p className={`${mono} text-deep`}>[ For properties ]</p>
          <h2 className="caps mt-3 text-[14vw] sm:text-[9vw] lg:text-[6vw]" data-rise>How a tour gets made</h2>
        </div>
        {steps.map((s) => (
          <div key={s.n} className="grid gap-6 border-t border-ink/15 px-4 py-14 sm:px-8 lg:grid-cols-8">
            <div className="lg:col-span-2">
              <p className="caps sticky top-24 text-[22vw] leading-[0.8] lg:text-[9vw]">{s.n}</p>
            </div>
            <div className="lg:col-span-4">
              <div className="relative aspect-[4/3] overflow-hidden grain" data-reveal>
                <img src={s.img} alt="" loading="lazy" className="film h-full w-full object-cover" />
              </div>
              <p className="caps mt-6 text-6xl sm:text-7xl" data-rise>{s.title}</p>
            </div>
            <div className="lg:col-span-2">
              <div className="sticky top-24 space-y-3">
                <p className={`${mono} text-deep`}>[ {s.tag} ]</p>
                <p className="text-lg leading-snug">{s.body}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ---------------- Memories wall ---------------- */}
      <div className="sprockets" style={{ ["--sp-bg" as string]: "#2d2a74", ["--sp-hole" as string]: "#000" }} aria-hidden />
      <section className="overflow-hidden bg-black px-4 py-16 text-[#ece6dc] sm:px-8" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)", backgroundSize: "28px 28px" }}>
        <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-4">
          <h2 className="caps text-[14vw] sm:text-[9vw] lg:text-[6vw]" data-rise>Outputs <span className="text-e-peri">(pick one up)</span></h2>
          <p className={`text-right ${mono}`}>Prints · events · tours</p>
        </div>
        <div className="mx-auto max-w-[1440px]">
          <Wall pieces={pieces} />
        </div>
      </section>

      {/* ---------------- Work ---------------- */}
      <section id="work" className="scroll-mt-16 bg-e-ink px-4 py-20 text-[#ece6dc] sm:px-8" data-tone="dark">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-end justify-between gap-4">
            <h2 className="caps text-[14vw] sm:text-[9vw] lg:text-[6vw]" data-rise>Recent work</h2>
            <Link href="/portfolio" className={`text-right hover:text-e-peri ${mono}`}>All tours →</Link>
          </div>
          <div className="mt-10 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {items.slice(0, 2).map((p, i) => (
              <Link key={p.slug} href={`/portfolio/${p.slug}`} className="group flex flex-col bg-e-ink" data-cursor="View tour">
                <div className="relative aspect-[3/4] overflow-hidden grain">{p.coverUrl && <img src={p.coverUrl} alt="" loading="lazy" className="film h-full w-full object-cover transition duration-700 group-hover:scale-105" />}</div>
                {label(String(i + 1).padStart(2, "0"), p.title, "bg-e-indigo text-[#ece6dc]")}
                <p className={`${mono} p-3 text-white/55`}>{p.city} · {p._count.scenes} rooms in 360</p>
              </Link>
            ))}
            {[
              ["/showcase/strip-3.webp", "Photobooth strips", "Baptism · Pasig"],
              ["/showcase/event-2.webp", "Event coverage", "Baptism · Pasig"],
            ].map(([src, t, sub], i) => (
              <a key={t} href={FACEBOOK} target="_blank" rel="noreferrer" className="group flex flex-col bg-e-ink" data-cursor="Facebook">
                <div className="relative aspect-[3/4] overflow-hidden grain"><img src={src} alt="" loading="lazy" className="film h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div>
                {label(String(i + 3).padStart(2, "0"), t, "bg-e-peri text-e-ink")}
                <p className={`${mono} p-3 text-white/55`}>{sub} · on Facebook</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- About ---------------- */}
      <section id="about" className="scroll-mt-16 bg-paper text-ink" data-tone="dark">
        <div className="grid lg:grid-cols-8">
          <div className="relative min-h-80 overflow-hidden grain lg:col-span-4">
            <img src="/showcase/event-4.webp" alt="Our team covering a baptism" loading="lazy" className="film absolute inset-0 h-full w-full object-cover" />
          </div>
          <div className="grid lg:col-span-4">
            {[
              ["Who we are", "[ Photo studio ]", "Ender started as a photobooth, printing photos at birthdays, baptisms and parties around Metro Manila, Bulacan and Rizal."],
              ["What's new", "[ 360 tours ]", "We now bring the same care to homes: real estate photos and 360 tours that let buyers walk through a property from their phone."],
            ].map(([t, tag, body], i) => (
              <article key={t} className={`flex flex-col justify-between gap-10 p-5 sm:p-8 ${i ? "bg-e-panel text-[#ece6dc]" : "bg-paper"}`}>
                <h3 className="caps text-5xl sm:text-6xl">{t}</h3>
                <div className="max-w-md space-y-3">
                  <p className={`${mono} opacity-60`}>{tag}</p>
                  <p className="font-mono text-sm uppercase leading-relaxed">{body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Marquee + FAQ ---------------- */}
      <div className="overflow-hidden bg-e-peri py-5 text-e-ink">
        <div className="caps flex w-max text-[14vw] sm:text-[8vw]" data-marquee aria-label="Real estate, 360 tours, floor plans, photobooth, events">
          {[0, 1].map((k) => (
            <span key={k} aria-hidden className="whitespace-nowrap pr-[0.3em]">Real estate ✦ 360 tours ✦ Floor plans ✦ Photobooth ✦ Events ✦</span>
          ))}
        </div>
      </div>
      <section className="bg-e-ink px-4 py-20 text-[#ece6dc] sm:px-8" data-tone="dark">
        <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-8">
          <h2 className="caps text-[14vw] sm:text-[9vw] lg:col-span-3 lg:text-[6vw]" data-rise>Questions</h2>
          <div className="divide-y divide-white/15 border-y border-white/15 lg:col-span-5">
            {faqs.map((f) => (
              <details key={f.q} className="group py-6">
                <summary className="caps flex cursor-pointer list-none items-center justify-between gap-6 text-3xl [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus size={22} className="shrink-0 transition group-open:rotate-45" />
                </summary>
                <p className="mt-3 max-w-xl leading-relaxed text-white/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Contact ---------------- */}
      <section className="grid bg-paper text-ink lg:grid-cols-8" data-tone="dark">
        <Link href="/book" className="group flex min-h-[60vh] flex-col justify-between bg-e-peri p-5 text-e-ink sm:p-8 lg:col-span-5" data-cursor="Book">
          <p className={mono}>[ Start here ]</p>
          <p className="caps text-[19vw] lg:text-[9vw]" data-skew>Book a call <span className="inline-block transition group-hover:translate-x-4">→</span></p>
        </Link>
        <div className={`flex flex-col justify-end gap-6 p-5 sm:p-8 lg:col-span-3 ${mono}`}>
          <p>Call<br /><a href={`tel:+63${PHONE.replace(/\s/g, "").slice(1)}`} className="caps text-4xl normal-case">{PHONE}</a></p>
          <p>Message<br /><a href={MESSENGER} target="_blank" rel="noreferrer" className="caps text-4xl">Messenger</a></p>
          <p>Service area<br /><span className="caps text-4xl">Metro Manila · Bulacan · Rizal</span></p>
        </div>
      </section>
    </MotionRoot>
  );
}

// A photo set into a line of type. With pano, a 360 image slowly pans inside it.
function Chip({ src, pano }: { src: string; pano?: boolean }) {
  return <span aria-hidden className={`chip ${pano ? "chip-pano" : ""}`} style={{ backgroundImage: `url(${src})` }} />;
}

// A 360 photo laid flat and panned with the scroll, while a counter runs 0° → 360°.
function Pano({ tour }: { tour: TourData | null | undefined }) {
  const scene = tour?.scenes.find((s) => s.isStart) ?? tour?.scenes[0];
  if (!scene) return null;
  return (
    <section className="relative h-svh overflow-hidden bg-e-ink text-[#ece6dc]" data-pano>
      <div className="absolute inset-0 flex h-full w-max" data-pano-img>
        <img src={scene.imageUrl} alt="" className="h-full w-auto max-w-none" />
        <img src={scene.imageUrl} alt="" aria-hidden className="h-full w-auto max-w-none" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/65" />
      <div className="relative flex h-full flex-col justify-between p-4 sm:p-8">
        <p className={`flex justify-between ${mono}`}><span>[ 360 tour ]</span><span>{scene.name.toUpperCase()}_360.JPG</span></p>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="caps max-w-3xl text-[13vw] lg:text-[6.5vw]">Every room, all the way around</h2>
          <p className="caps text-[22vw] leading-none text-e-peri lg:text-[11vw]" data-pano-deg>0°</p>
        </div>
      </div>
    </section>
  );
}
