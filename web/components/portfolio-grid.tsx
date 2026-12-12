import Link from "next/link";
import type { PortfolioItem } from "@/lib/api";

export function PortfolioGrid({ items }: { items: PortfolioItem[] }) {
  if (!items.length) return <p className="rounded-3xl border border-dashed border-line p-12 text-center text-muted">New tours are on the way.</p>;
  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p, i) => (
        <li key={p.slug} className="reveal">
          <Link href={`/portfolio/${p.slug}`} className="group block">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-line">
              {p.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.coverUrl} alt="" loading="lazy" className="drift h-full w-full object-cover" />
              )}
            </div>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Fig. {String(i + 1).padStart(2, "0")} · {p.propertyType ?? "Property"}
            </p>
            <p className="mt-2 font-display text-2xl leading-tight">{p.title}</p>
            <p className="mt-1 text-sm text-muted">{p.city}</p>
            <p className="mt-2 font-mono text-[11px] tracking-wide text-muted">
              {p._count.scenes} rooms in 360 · {p._count.photos} photos
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
