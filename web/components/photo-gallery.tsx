"use client";

import { useEffect, useState } from "react";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import type { Photo } from "@/lib/api";

export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const step = (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const current = open === null ? null : photos[open];

  return (
    <>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p, i) => (
          <li key={p.id}>
            <button onClick={() => setOpen(i)} className="block aspect-[3/2] w-full overflow-hidden bg-[#fbf8f1] p-1.5 shadow-md" aria-label={`Open photo ${i + 1}${p.caption ? `, ${p.caption}` : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.caption ?? ""} loading="lazy" className="h-full w-full bg-line object-cover transition hover:opacity-90" />
            </button>
          </li>
        ))}
      </ul>
      {current && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={current.url} alt={current.caption ?? ""} className="max-h-full max-w-full rounded-lg" onClick={(e) => e.stopPropagation()} />
          <button aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white" onClick={() => setOpen(null)}><X size={22} /></button>
          {photos.length > 1 && (
            <>
              <button aria-label="Previous photo" className="absolute left-3 rounded-full bg-white/10 p-2 text-white" onClick={(e) => (e.stopPropagation(), step(-1))}><CaretLeft size={24} /></button>
              <button aria-label="Next photo" className="absolute right-3 rounded-full bg-white/10 p-2 text-white" onClick={(e) => (e.stopPropagation(), step(1))}><CaretRight size={24} /></button>
            </>
          )}
          {current.caption && <p className="absolute bottom-5 text-sm text-white/80">{current.caption}</p>}
        </div>
      )}
    </>
  );
}
