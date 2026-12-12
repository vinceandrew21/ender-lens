import type { Tour as TourData } from "@/lib/api";
import { Tour } from "./tour";
import { PhotoGallery } from "./photo-gallery";

export function PropertyView({ tour, eyebrow, aside }: { tour: TourData; eyebrow?: string; aside?: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-6xl px-4 py-10">
      {eyebrow && <p className="font-mono text-xs uppercase tracking-[0.3em] text-violet">{eyebrow}</p>}
      <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">{tour.title}</h1>
      <p className="mt-2 text-muted">{[tour.propertyType, tour.city].filter(Boolean).join(" · ")}</p>

      {tour.scenes.length > 0 && (
        <Tour scenes={tour.scenes} floorplanUrl={tour.floorplanUrl} className="mt-8 h-[60vh] min-h-[360px] rounded-3xl border border-line shadow-xl" />
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          {tour.description && <p className="max-w-2xl whitespace-pre-line text-lg leading-relaxed text-ink/85">{tour.description}</p>}
          {tour.photos.length > 0 && (
            <section>
              <h2 className="font-display text-2xl">Photos</h2>
              <PhotoGallery photos={tour.photos} />
            </section>
          )}
        </div>
        {aside && <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">{aside}</aside>}
      </div>
    </article>
  );
}
