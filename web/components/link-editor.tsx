"use client";

import { useEffect, useRef, useState } from "react";
import { Viewer } from "@photo-sphere-viewer/core";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/markers-plugin/index.css";
import type { StudioScene } from "@/lib/studio";

type Props = {
  scene: StudioScene;
  scenes: StudioScene[];
  onAdd: (targetSceneId: string, yaw: number, pitch: number) => void;
  onRemove: (hotspotId: string) => void;
};

/** Click inside the 360 photo where a door is, then pick the room it leads to. */
export function LinkEditor({ scene, scenes, onAdd, onRemove }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const markers = useRef<MarkersPlugin | null>(null);
  const [pending, setPending] = useState<{ yaw: number; pitch: number } | null>(
    null,
  );
  // Bumped when a viewer is created so the saved links get drawn on it.
  const [, setViewerId] = useState(0);
  const names = Object.fromEntries(scenes.map((s) => [s.id, s.name]));

  useEffect(() => {
    const container = el.current;
    if (!container) return;
    let viewer: Viewer | null = null;
    // Deferred one tick so React's dev double-mount doesn't destroy a viewer mid-load.
    const timer = setTimeout(() => {
      viewer = new Viewer({
        container,
        panorama: scene.imageUrl,
        navbar: ["zoom", "move", "fullscreen"],
        plugins: [MarkersPlugin],
        defaultZoomLvl: 10,
      });
      const m = viewer.getPlugin<MarkersPlugin>(MarkersPlugin);
      markers.current = m;
      setViewerId((n) => n + 1);
      viewer.addEventListener("click", ({ data }) => {
        if (!data.rightclick) setPending({ yaw: data.yaw, pitch: data.pitch });
      });
      m.addEventListener("select-marker", ({ marker }) => {
        if (confirm(`Remove the link to "${marker.config.tooltip}"?`))
          onRemove(marker.id);
      });
    });
    return () => {
      clearTimeout(timer);
      markers.current = null;
      viewer?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.imageUrl]);

  // Redraw link markers whenever the saved hotspots change.
  useEffect(() => {
    markers.current?.setMarkers(
      scene.hotspots.map((h) => ({
        id: h.id,
        position: { yaw: h.yaw, pitch: h.pitch },
        html: `<span style="display:grid;place-items:center;width:34px;height:34px;border-radius:999px;background:#6a5ae0;color:#fff;border:3px solid #fff;font:600 16px system-ui;box-shadow:0 4px 12px rgba(0,0,0,.35)">→</span>`,
        anchor: "center center",
        tooltip: names[h.targetSceneId] ?? "Room",
      })),
    );
  });

  const targets = scenes.filter((s) => s.id !== scene.id);

  return (
    <div className="relative h-[420px] overflow-hidden rounded-2xl bg-night">
      <div ref={el} className="absolute inset-0" />
      {pending && (
        <div className="absolute inset-x-3 bottom-14 z-20 mx-auto max-w-sm rounded-2xl bg-card p-4 shadow-xl">
          <p className="text-sm font-medium">This spot leads to…</p>
          {targets.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              Upload another room first.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {targets.map((t) => (
                <button
                  key={t.id}
                  onClick={() => (
                    onAdd(t.id, pending.yaw, pending.pitch),
                    setPending(null)
                  )}
                  className="rounded-full bg-ink px-3 py-1.5 text-sm text-paper"
                >
                  {t.name}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={() => setPending(null)}
            className="mt-3 text-sm text-muted"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
