import type { Scene } from "@/lib/api";

type Props = {
  url: string;
  scenes: Pick<Scene, "id" | "name" | "mapX" | "mapY">[];
  current?: string;
  onPick?: (id: string) => void;
  /** Studio editing: click empty space on the plan to place the selected room. */
  onPlace?: (x: number, y: number) => void;
  className?: string;
};

export function FloorPlan({ url, scenes, current, onPick, onPlace, className = "" }: Props) {
  return (
    <div
      className={`relative overflow-hidden bg-white ${onPlace ? "cursor-crosshair" : ""} ${className}`}
      onClick={(e) => {
        if (!onPlace) return;
        const r = e.currentTarget.getBoundingClientRect();
        onPlace((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="Floor plan" className="block w-full select-none" draggable={false} />
      {scenes.map(
        (s) =>
          s.mapX != null &&
          s.mapY != null && (
            <button
              key={s.id}
              title={s.name}
              aria-label={`Go to ${s.name}`}
              onClick={(e) => {
                e.stopPropagation();
                onPick?.(s.id);
              }}
              style={{ left: `${s.mapX * 100}%`, top: `${s.mapY * 100}%` }}
              className={`absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ${
                s.id === current ? "scale-125 bg-violet" : "bg-peri"
              }`}
            />
          ),
      )}
    </div>
  );
}
