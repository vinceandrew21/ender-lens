import Link from "next/link";
import { FACEBOOK, MESSENGER, PHONE, Wordmark } from "@/components/brand";
import { Clock } from "@/components/clock";
import { Cursor } from "@/components/cursor";

const mono = "font-mono text-[11px] uppercase leading-[1.45] tracking-[0.16em]";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Cursor />
      <header className="sticky top-0 z-40 grid h-14 grid-cols-[1fr_auto] text-e-ink sm:h-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)_auto_auto]">
        <div className="flex items-center gap-4 bg-paper px-4 text-ink">
          <Wordmark />
          <span className={`hidden text-ink xl:block ${mono}`}>360 tours · Photobooth</span>
        </div>
        {/* Color blocks from the brand palette, light to deep, instead of one dark bar. */}
        <nav className="hidden grid-cols-4 lg:grid">
          {[
            ["Services", "/#services", "bg-e-lilac text-e-ink"],
            ["Photobooth", "/#photobooth", "bg-e-peri text-e-ink"],
            ["Work", "/#work", "bg-[#5b57cf] text-[#f4f0e8]"],
            ["About", "/#about", "bg-e-indigo text-[#f4f0e8]"],
          ].map(([label, href, tone], i) => (
            <Link key={label} href={href} className={`flex flex-col justify-between px-4 py-2 transition-[filter] hover:brightness-110 ${tone}`}>
              <span className="font-mono text-[10px] opacity-70">0{i + 1}</span>
              <span className="caps text-lg">{label}</span>
            </Link>
          ))}
        </nav>
        <div className={`hidden items-center gap-2 bg-paper px-4 text-ink xl:flex ${mono}`}>
          <span className="size-2 animate-pulse rounded-full bg-e-indigo" aria-hidden />
          Booking now · <Clock />
        </div>
        <Link href="/book" className="flex items-center justify-center bg-e-peri px-5 transition-colors hover:bg-e-lilac sm:px-7">
          <span className="caps text-lg">Book a call</span>
        </Link>
      </header>
      <main>{children}</main>
      <footer className="overflow-hidden border-t border-line">
        <div className={`mx-auto grid max-w-[1440px] gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 ${mono}`}>
          <div className="space-y-3 normal-case tracking-normal">
            <Wordmark />
            <p className="max-w-xs font-sans text-sm leading-relaxed text-muted">360 virtual tours, real estate photos and event photobooth by Ender Photobooth.</p>
          </div>
          <div className="space-y-2">
            <p className="text-muted">Service area</p>
            <p>Metro Manila, Bulacan, Rizal</p>
          </div>
          <div className="space-y-2">
            <p className="text-muted">Contact</p>
            <p><a href={`tel:+63${PHONE.replace(/\s/g, "").slice(1)}`} className="hover:text-violet">{PHONE}</a></p>
            <p><a href={MESSENGER} target="_blank" rel="noreferrer" className="hover:text-violet">Messenger</a></p>
            <p><Link href="/book" className="hover:text-violet">Book a call</Link></p>
          </div>
          <div className="space-y-2">
            <p className="text-muted">Follow</p>
            <p><a href={FACEBOOK} target="_blank" rel="noreferrer" className="hover:text-violet">Facebook</a></p>
            <p><Link href="/privacy" className="hover:text-violet">Privacy</Link></p>
          </div>
        </div>
        <div className={`mx-auto flex max-w-[1440px] justify-between px-4 text-muted sm:px-6 ${mono}`}>
          <span>© Ender Photobooth</span>
          <span>Made in the Philippines</span>
        </div>
        <p aria-hidden className="select-none whitespace-nowrap px-2 text-center font-script text-[27vw] italic leading-[0.8] tracking-tight text-ink/[0.07] sm:text-[24vw]">
          EnDEr
        </p>
      </footer>
    </>
  );
}
