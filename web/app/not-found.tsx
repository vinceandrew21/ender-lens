import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { PillLink } from "@/components/pill-link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-4 py-16 sm:px-6">
      <Wordmark />
      <p className="eyebrow mt-16">404 · Page not found</p>
      <h1 className="mt-5 font-display text-5xl leading-tight tracking-tight sm:text-6xl">
        This room <em className="text-violet">isn&apos;t</em> on the plan.
      </h1>
      <p className="mt-5 max-w-md leading-relaxed text-muted">
        The page may have moved, or the tour link was turned off or replaced. If someone sent you this link, ask them for a new one.
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-6">
        <PillLink href="/">Back to home</PillLink>
        <Link href="/portfolio" className="text-sm font-medium text-ink/80 hover:text-ink">See the portfolio</Link>
        <Link href="/book" className="text-sm font-medium text-ink/80 hover:text-ink">Contact us</Link>
      </div>
    </main>
  );
}
