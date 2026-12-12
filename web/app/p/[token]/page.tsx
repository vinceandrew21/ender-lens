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
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Wordmark />
          <span className="font-mono text-xs text-muted">Private tour</span>
        </div>
      </header>
      <Suspense fallback={<div className="mx-auto mt-10 h-[60vh] max-w-6xl animate-pulse rounded-3xl bg-line/60" />}>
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
          <a href={MESSENGER} target="_blank" rel="noreferrer" className="block rounded-2xl border border-line bg-card p-5 text-sm hover:border-ink/30">
            <span className="font-medium">Questions or changes?</span>
            <span className="block text-muted">Message Ender on Messenger</span>
          </a>
        </>
      }
    />
  );
}
