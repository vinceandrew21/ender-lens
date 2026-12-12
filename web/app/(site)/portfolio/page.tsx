import { Suspense } from "react";
import type { Metadata } from "next";
import { PortfolioGrid } from "@/components/portfolio-grid";
import { getJson, type PortfolioItem } from "@/lib/api";

export const metadata: Metadata = { title: "Portfolio" };

export default function PortfolioPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Portfolio</h1>
      <p className="mt-2 max-w-xl text-muted">Homes we&apos;ve shot, shared with the owners&apos; permission. Open one to walk through it in 360.</p>
      <div className="mt-10">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-line/60" />}>
          <List />
        </Suspense>
      </div>
    </section>
  );
}

async function List() {
  return <PortfolioGrid items={(await getJson<PortfolioItem[]>("/api/public/portfolio")) ?? []} />;
}
