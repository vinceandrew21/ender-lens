import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyView } from "@/components/property-view";
import { getJson, type Tour } from "@/lib/api";

export default function Page({ params }: PageProps<"/portfolio/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-10 h-[60vh] max-w-6xl animate-pulse rounded-3xl bg-line/60" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/portfolio/[slug]">, "params">) {
  const { slug } = await params;
  const tour = await getJson<Tour>(`/api/public/portfolio/${encodeURIComponent(slug)}`);
  if (!tour) notFound();
  return (
    <PropertyView
      tour={tour}
      eyebrow="Portfolio"
      aside={
        <div className="rounded-2xl border border-line bg-card p-5">
          <p className="font-display text-lg">Want this for your property?</p>
          <p className="mt-1 text-sm text-muted">Photos, 360 tour and floor plan, shot in one visit.</p>
          <Link href="/book" className="btn-primary mt-4 block rounded-full px-5 py-2.5 text-center font-medium">Book a call</Link>
        </div>
      }
    />
  );
}
