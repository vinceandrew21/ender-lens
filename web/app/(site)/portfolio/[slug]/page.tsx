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
        <div className="bg-[#fbf8f1] p-5 text-e-ink shadow-xl">
          <p className="caps text-4xl">Want this for your property?</p>
          <p className="mt-3 leading-snug text-e-ink/75">Photos, 360 tour and floor plan, shot in one visit.</p>
          <Link href="/book" className="caps mt-5 block bg-e-peri px-5 py-3 text-center text-2xl transition-colors hover:bg-e-lilac">Book a call</Link>
        </div>
      }
    />
  );
}
