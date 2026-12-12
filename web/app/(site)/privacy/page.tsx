import type { Metadata } from "next";
import { MESSENGER, PHONE } from "@/components/brand";

export const metadata: Metadata = { title: "Privacy" };

// Plain-language notice. Have it reviewed before launch.
export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Privacy</p>
      <h1 className="mt-5 font-display text-4xl tracking-tight sm:text-5xl">How we handle your information</h1>
      <div className="mt-10 space-y-6 leading-relaxed text-ink/85">
        <p>
          Ender Photobooth (&ldquo;we&rdquo;) collects only what we need to answer your request and deliver your photos and tours, in line with the Philippine Data Privacy Act
          of 2012.
        </p>
        <h2 className="pt-4 font-display text-2xl">What we collect</h2>
        <p>When you book a call: your name, phone number or email, the property&apos;s city, your preferred date and anything you write in the form.</p>
        <p>When we shoot your property: photos and 360 images of the rooms you ask us to capture, and the details you give us about the property.</p>
        <h2 className="pt-4 font-display text-2xl">How we use it</h2>
        <p>To contact you about your booking, prepare a quote, and build your private tour page. We don&apos;t sell your information or use it for advertising.</p>
        <h2 className="pt-4 font-display text-2xl">Who can see your tour</h2>
        <p>
          Your tour page is private: only people with the link can open it, and the street address is never shown. We add a home to our public portfolio only with your
          permission, and you can ask us to remove it or turn the link off at any time.
        </p>
        <h2 className="pt-4 font-display text-2xl">Your rights</h2>
        <p>
          You can ask to see, correct or delete your information. Message us on{" "}
          <a href={MESSENGER} target="_blank" rel="noreferrer" className="text-violet underline-offset-4 hover:underline">
            Messenger
          </a>{" "}
          or call {PHONE}.
        </p>
      </div>
    </article>
  );
}
