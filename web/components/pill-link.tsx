import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

/** Primary call to action: label plus an arrow in a circle. */
export function PillLink({ href, children, tone = "ink", className = "" }: { href: string; children: React.ReactNode; tone?: "ink" | "light"; className?: string }) {
  const look = tone === "light" ? "bg-[#f3eee6] text-[#1d1b18]" : "btn-primary";
  const dot = tone === "light" ? "bg-[#1d1b18] text-[#f3eee6]" : "bg-paper text-ink";
  return (
    <Link href={href} className={`group inline-flex items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 font-medium transition hover:opacity-90 ${look} ${className}`}>
      {children}
      <span className={`grid size-8 place-items-center rounded-full transition group-hover:translate-x-0.5 ${dot}`}>
        <ArrowRight size={15} />
      </span>
    </Link>
  );
}
