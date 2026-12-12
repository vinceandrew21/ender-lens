import { Suspense } from "react";
import type { Metadata } from "next";
import { Tour } from "@/components/tour";
import { getJson, type Tour as TourData } from "@/lib/api";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Bare full-screen tour for <iframe> embeds on other websites.
export default function EmbedPage({ params }: PageProps<"/embed/[token]">) {
  return (
    <div className="h-dvh w-full bg-night">
      <Suspense fallback={<div className="h-full animate-pulse bg-night" />}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}

async function Content({ params }: Pick<PageProps<"/embed/[token]">, "params">) {
  const { token } = await params;
  const tour = await getJson<TourData>(`/api/public/share/${encodeURIComponent(token)}`);
  if (!tour) return <p className="grid h-full place-items-center text-white/60">This tour is no longer available.</p>;
  return (
    <div className="relative h-full">
      <Tour scenes={tour.scenes} floorplanUrl={tour.floorplanUrl} className="h-full" />
      <a href="/" target="_blank" className="absolute bottom-14 left-3 z-10 rounded-full bg-black/55 px-3 py-1 font-mono text-[10px] tracking-widest text-white/80 backdrop-blur">
        EnDEr [lens]
      </a>
    </div>
  );
}
