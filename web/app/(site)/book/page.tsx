import type { Metadata } from "next";
import { MESSENGER, PHONE } from "@/components/brand";
import { BookForm } from "./book-form";

export const metadata: Metadata = { title: "Book a call" };

export default function BookPage() {
  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-4 py-14 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Book a call</h1>
        <p className="mt-3 max-w-md text-lg text-muted">Tell us about the property. We&apos;ll call or message you to confirm the shoot date and quote.</p>
        <div className="mt-8 space-y-2 text-sm">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Prefer to chat?</p>
          <p><a href={MESSENGER} target="_blank" rel="noreferrer" className="font-medium text-violet hover:underline">Message us on Messenger</a></p>
          <p>or call <span className="font-medium">{PHONE}</span></p>
        </div>
      </div>
      <BookForm />
    </section>
  );
}
