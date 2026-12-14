import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MESSENGER, Wordmark } from "@/components/brand";
import { PropertyView } from "@/components/property-view";
import { ShareBox } from "@/components/share-box";
import { getJson, type Tour } from "@/lib/api";

// Private client links must not show up in search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ClientPage({ params }: PageProps<"/p/[token]">) {
  return (
    <>
      <header className="grid h-14 grid-cols-[1fr_auto] sm:h-16">
        <div className="flex items-center bg-paper px-4 sm:px-8">
          <Wordmark />
        </div>
        <span className="caps flex items-center bg-e-indigo px-5 text-lg text-[#ece6dc] sm:px-7">Private tour</span>
      </header>
      <Suspense fallback={<div className="mx-4 mt-10 h-[60vh] animate-pulse bg-line/60 sm:mx-8" />}>
        <Content params={params} />
      </Suspense>
    </>
  );
}

async function Content({ params }: Pick<PageProps<"/p/[token]">, "params">) {
  const { token } = await params;
  const tour = await getJson<Tour>(`/api/public/share/${encodeURIComponent(token)}`);
  if (!tour) notFound();
  return (
    <PropertyView
      tour={tour}
      eyebrow={tour.clientName ? `Prepared for ${tour.clientName}` : "Your property"}
      aside={
        <>
          <ShareBox path={`/p/${token}`} embedPath={`/embed/${token}`} />
          <a href={MESSENGER} target="_blank" rel="noreferrer" className="group block bg-e-peri p-5 text-e-ink transition-colors hover:bg-e-lilac">
            <span className="caps block text-3xl">Questions or changes?</span>
            <span className="mt-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
              Message Ender on Messenger <span className="text-base transition group-hover:translate-x-1">→</span>
            </span>
          </a>
        </>
      }
    />
  );
}
