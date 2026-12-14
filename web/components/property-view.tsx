import type { Tour as TourData } from "@/lib/api";
import { Tour } from "./tour";
import { PhotoGallery } from "./photo-gallery";

const mono = "font-mono text-[11px] uppercase leading-[1.45] tracking-[0.14em]";

/** One property: client link (/p) and portfolio page. Styled like the homepage: caps headline, mono labels, film-framed tour. */
export function PropertyView({ tour, eyebrow, aside }: { tour: TourData; eyebrow?: string; aside?: React.ReactNode }) {
  const facts = [tour.propertyType, tour.city].filter(Boolean).join(" · ");
  return (
    <article className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 sm:py-14">
      {eyebrow && <p className={`text-ink ${mono}`}>[ {eyebrow} ]</p>}
      <h1 className="caps mt-5 text-[13vw] sm:text-7xl lg:text-8xl">{tour.title}</h1>
      {facts && <p className={`mt-4 text-ink ${mono}`}>{facts}</p>}

      {tour.scenes.length > 0 && (
        <figure className="mt-10 bg-e-ink p-2 sm:p-3">
          <Tour scenes={tour.scenes} floorplanUrl={tour.floorplanUrl} className="h-[62vh] min-h-[360px]" />
          <figcaption className={`flex justify-between px-1 pt-2 text-[#c9a86a] ${mono}`}>
            <span>▸ 360° tour · {tour.scenes.length} rooms</span>
            <span className="hidden sm:block">Drag to look around · tap arrows to walk</span>
          </figcaption>
        </figure>
      )}

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_360px]">
        <div className="space-y-14">
          {tour.description && <p className="max-w-2xl whitespace-pre-line text-lg leading-relaxed text-ink/80">{tour.description}</p>}
          {tour.photos.length > 0 && (
            <section>
              <div className="flex items-end justify-between gap-4">
                <h2 className="caps text-5xl sm:text-6xl">Photos</h2>
                <p className={`text-right ${mono}`}>({tour.photos.length}) Tap to enlarge</p>
              </div>
              <PhotoGallery photos={tour.photos} />
            </section>
          )}
        </div>
        {aside && <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">{aside}</aside>}
      </div>
    </article>
  );
}
