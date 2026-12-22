// How a 360 tour moves: floor rings, walking between points, and Play. Shared with the capture app, which bundles this
// file into its web view (mobile/scripts/build-viewer.mjs), so it must not import anything at runtime.
import type { Viewer } from "@photo-sphere-viewer/core";
import type { VirtualTourLink, VirtualTourNode, VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";

type Point = { id: string; links?: { nodeId: string; position?: unknown }[] };
type Angles = { yaw: number; pitch: number };
const angles = (link: { position?: unknown }) => link.position as Angles;

/** VirtualTourPlugin options for a walk-through with rings on the floor. */
export const walkOptions = (viewer: () => Viewer | null) => ({
  positionMode: "manual" as const,
  // 2d pins each ring to its spot in the photo; 3d would only show a direction.
  renderMode: "2d" as const,
  arrowStyle: { element: floorRing, size: { width: 110, height: 80 } },
  getLinkTooltip: (_: string, __: VirtualTourLink, node: VirtualTourNode) => node.name ?? "",
  transitionOptions: (to: VirtualTourNode, from?: VirtualTourNode) => {
    const out = from?.links?.find((l) => l.nodeId === to.id);
    const back = to.links?.find((l) => l.nodeId === from?.id);
    // Walking to a linked point: keep looking the same way, fading straight into the next photo.
    if (out && back) {
      const yaw = viewer()!.getPosition().yaw - angles(out).yaw + angles(back).yaw + Math.PI;
      return { rotateTo: { yaw, pitch: viewPitch(to, yaw) }, rotation: false, speed: 900 };
    }
    // Starting, or jumping to a room by name: face somewhere you can go.
    const first = to.links?.[0];
    return first ? { rotateTo: { yaw: angles(first).yaw, pitch: viewPitch(to, angles(first).yaw) } } : {};
  },
});

/** Look down just enough to see the ring ahead: a near one is steeply below, a far one close to the horizon. */
function viewPitch(node: Point, yaw: number) {
  const ahead = node.links?.map(angles).sort((a, b) => turn(a.yaw, yaw) - turn(b.yaw, yaw))[0];
  return ahead && turn(ahead.yaw, yaw) < 1 ? Math.min(-0.15, Math.max(-0.85, ahead.pitch + 0.4)) : -0.15;
}

/** Angle between two headings, 0 to π. */
const turn = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** A disc lying on the floor: bigger and rounder close by, a thin small ellipse far away. */
function floorRing(link: VirtualTourLink) {
  const near = Math.sin(Math.max(0, -angles(link).pitch));
  const width = Math.min(100, Math.max(44, 120 * near));
  const button = document.createElement("button");
  button.className = "floor-ring";
  button.setAttribute("aria-label", `Go to ${link.data?.name ?? "the next point"}`);
  const disc = document.createElement("span");
  disc.style.width = `${width}px`;
  disc.style.height = `${Math.max(18, width * near)}px`;
  button.append(disc);
  return button;
}

/** Next step of an automatic tour: towards the first point not seen yet, only ever through linked points. */
export function nextStop(points: Point[], current: string, seen: Set<string>): string | null {
  const byId = new Map(points.map((p) => [p.id, p]));
  // First hop from the current point to every point that can be walked to, shortest way.
  const hop = new Map<string, string>([[current, current]]);
  for (const id of hop.keys()) {
    for (const { nodeId } of byId.get(id)?.links ?? []) {
      if (byId.has(nodeId) && !hop.has(nodeId)) hop.set(nodeId, id === current ? nodeId : hop.get(id)!);
    }
  }
  const goal = points.find((p) => !seen.has(p.id) && hop.has(p.id));
  return goal ? hop.get(goal.id)! : null;
}

/**
 * Walks through the whole tour, looking around at each new point. Any touch, click, scroll or key stops it.
 * `seen` lets a stopped tour carry on where it left off. Returns the stop function.
 */
export function playTour(viewer: Viewer, tour: VirtualTourPlugin, points: Point[], seen: Set<string>, onStop: () => void) {
  let playing = true;
  const user = ["pointerdown", "wheel", "keydown"];
  const stop = () => {
    if (!playing) return;
    playing = false;
    user.forEach((e) => viewer.container.removeEventListener(e, stop, true));
    viewer.stopAnimation();
    onStop();
  };
  user.forEach((e) => viewer.container.addEventListener(e, stop, { capture: true, passive: true }));

  (async () => {
    let side = 1;
    while (playing) {
      const here = tour.getCurrentNode()?.id;
      if (!here) return stop();
      const isNew = !seen.has(here);
      seen.add(here);
      const next = nextStop(points, here, seen);
      const door = next && points.find((p) => p.id === here)?.links?.find((l) => l.nodeId === next);
      const { yaw, pitch } = viewer.getPosition();
      if (isNew) {
        await viewer.animate({ yaw: yaw + side * 0.6, pitch: Math.max(pitch, -0.2), speed: "2.5rpm" });
        side = -side;
      }
      if (!playing) return;
      if (!door) {
        // Everything has been seen; the next Play starts over.
        seen.clear();
        return stop();
      }
      await viewer.animate({ ...angles(door), pitch: Math.max(-0.6, angles(door).pitch + 0.3), speed: "4rpm" });
      if (!playing) return;
      // Loading can fail or be overtaken by a click on a room name.
      if (!(await tour.setCurrentNode(next).catch(() => false))) return stop();
    }
  })();
  return stop;
}
