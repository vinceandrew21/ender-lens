"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { Viewer } from "@photo-sphere-viewer/core";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";
import { AutorotatePlugin } from "@photo-sphere-viewer/autorotate-plugin";
import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/markers-plugin/index.css";
import "@photo-sphere-viewer/virtual-tour-plugin/index.css";
import type { Scene } from "@/lib/api";
import { playTour, walkOptions } from "@/lib/tour-motion";
import { FloorPlan } from "./floor-plan";

type Props = {
  scenes: Scene[];
  floorplanUrl?: string | null;
  className?: string;
  /** Hide the room list and floor plan, e.g. the small hero preview. */
  minimal?: boolean;
  /** Homepage hero: no controls bar, slow drift that pauses while someone looks around. */
  hero?: boolean;
  onRoomChange?: (name: string) => void;
};

export function TourViewer({ scenes, floorplanUrl, className = "", minimal = false, hero = false, onRoomChange }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const tour = useRef<VirtualTourPlugin | null>(null);
  const start = scenes.find((s) => s.isStart) ?? scenes[0];
  const [current, setCurrent] = useState(start?.id);
  const view = useRef<Viewer | null>(null);
  const seen = useRef(new Set<string>());
  const stopPlaying = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  // Collapsed on phones so the plan does not cover the room.
  const [showPlan, setShowPlan] = useState(() => window.innerWidth >= 640);

  useEffect(() => {
    const container = el.current;
    if (!container || !start) return;
    let viewer: Viewer | null = null;
    const visited = seen.current;
    // Deferred one tick: an instant mount/unmount (React dev double-mount) would otherwise
    // destroy the tour plugin while it is still loading its first room.
    const timer = setTimeout(() => {
      viewer = new Viewer({
        container,
        loadingTxt: "Loading room…",
        navbar: hero ? false : ["zoom", "move", "caption", "fullscreen"],
        defaultZoomLvl: 20,
        // Hero: no wheel zoom and no "use Ctrl/two fingers" hints; the page scrolls normally over it.
        mousewheel: !hero,
        touchmoveTwoFingers: false,
        plugins: [
          ...(hero
            ? [[AutorotatePlugin, { autorotateSpeed: "0.6rpm", autostartDelay: 1500, autostartOnIdle: true, autorotatePitch: "-2deg" }] as [typeof AutorotatePlugin, object]]
            : []),
          MarkersPlugin,
          [
            VirtualTourPlugin,
            {
              ...walkOptions(() => viewer),
              startNodeId: start.id,
              nodes: scenes.map((s) => ({
                id: s.id,
                panorama: s.imageUrl,
                name: s.name,
                caption: s.name,
                links: hero ? [] : s.hotspots.map((h) => ({
                  nodeId: h.targetSceneId,
                  position: { yaw: h.yaw, pitch: h.pitch },
                  data: { name: scenes.find((x) => x.id === h.targetSceneId)?.name },
                })),
              })),
            },
          ],
        ],
      });
      const plugin = viewer.getPlugin<VirtualTourPlugin>(VirtualTourPlugin);
      plugin.addEventListener("node-changed", (e) => {
        setCurrent(e.node.id);
        onRoomChange?.(e.node.name ?? "");
      });
      tour.current = plugin;
      view.current = viewer;
    });
    return () => {
      clearTimeout(timer);
      stopPlaying.current?.();
      visited.clear();
      tour.current = null;
      view.current = null;
      viewer?.destroy();
    };
    // Rebuild only when the tour itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenes]);

  const go = (id: string) => {
    stopPlaying.current?.();
    tour.current?.setCurrentNode(id);
  };
  const togglePlay = () => {
    if (playing) return stopPlaying.current?.();
    if (!view.current || !tour.current) return;
    setPlaying(true);
    const points = scenes.map((s) => ({ id: s.id, links: s.hotspots.map((h) => ({ nodeId: h.targetSceneId, position: { yaw: h.yaw, pitch: h.pitch } })) }));
    stopPlaying.current = playTour(view.current, tour.current, points, seen.current, () => setPlaying(false));
  };

  if (!start) {
    return (
      <div
        className={`grid place-items-center bg-night text-white/60 ${className}`}
      >
        No 360 rooms yet
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-night ${className}`}>
      <div ref={el} className="absolute inset-0" />
      {!minimal && (
        <>
          <nav
            aria-label="Rooms"
            className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-1.5rem)] gap-1.5 overflow-x-auto"
          >
            {scenes.map((s) => (
              <button
                key={s.id}
                onClick={() => go(s.id)}
                aria-current={s.id === current}
                className="caps shrink-0 bg-black/60 px-3 py-1.5 text-base text-white backdrop-blur transition hover:bg-black/80 aria-[current=true]:bg-e-peri aria-[current=true]:text-e-ink"
              >
                {s.name}
              </button>
            ))}
          </nav>
          {start.hotspots.length > 0 && (
            <button
              onClick={togglePlay}
              className="caps absolute bottom-14 left-3 z-10 flex items-center gap-2 bg-e-peri px-4 py-2 text-lg text-e-ink"
            >
              {playing ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
              {playing ? "Pause" : "Play tour"}
            </button>
          )}
          {floorplanUrl && (
            <div className="absolute bottom-14 right-3 z-10 w-40 sm:w-56">
              <button
                onClick={() => setShowPlan((v) => !v)}
                className="mb-1.5 ml-auto block bg-black/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white backdrop-blur"
              >
                {showPlan ? "Hide floor plan" : "Floor plan"}
              </button>
              {showPlan && (
                <FloorPlan
                  url={floorplanUrl}
                  scenes={scenes}
                  current={current}
                  onPick={go}
                  className="p-1 shadow-lg"
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
