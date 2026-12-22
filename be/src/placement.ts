import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { prisma } from "./db.js";
import { env } from "./env.js";
import { uploadPath } from "./storage.js";

export type PlacementState = { status: "idle" | "running" | "done" | "failed"; error?: string };
type Door = { from: string; to: string; yaw: number; pitch: number };
type Result = { points: Record<string, [number, number]>; doors: Door[] };

// shortcut: state and queue live in this process; a restart forgets a running job (press the button again).
// Move to a job table if more than one server ever runs.
const states = new Map<string, PlacementState>();
let queue: Promise<unknown> = Promise.resolve();

export const placementState = (projectId: string): PlacementState => states.get(projectId) ?? { status: "idle" };

/** Starts matching a project's photos; one project at a time, since a run uses every core. */
export function startPlacement(projectId: string) {
  if (placementState(projectId).status === "running") return;
  states.set(projectId, { status: "running" });
  queue = queue.then(() => place(projectId)).then(
    (state) => states.set(projectId, state),
    (e) => {
      console.error("Placement failed", projectId, e);
      states.set(projectId, { status: "failed", error: "Couldn't match the photos. Try again, or add the arrows by hand." });
    },
  );
}

async function place(projectId: string): Promise<PlacementState> {
  const scenes = await prisma.scene.findMany({ where: { projectId } });
  const files = scenes.map((s) => path.basename(s.imageUrl));
  const { stdout } = await promisify(execFile)(
    env.PLACEMENT_PYTHON,
    ["placement/place.py", uploadPath(`/uploads/${projectId}`)!, ...files],
    { timeout: 60 * 60_000, maxBuffer: 64 * 1024 * 1024 },
  );
  const { points, doors } = JSON.parse(stdout.trim().split("\n").at(-1)!) as Result;
  if (Object.keys(points).length < 2) {
    return { status: "failed", error: "The photos don't overlap enough to match. Take them closer together, with one in each doorway." };
  }

  await prisma.$transaction(async (tx) => {
    // Rooms can be deleted, and doors added by hand, while the photos are being matched.
    const now = await tx.scene.findMany({ where: { projectId }, include: { hotspots: true } });
    const ids = new Map(now.map((s) => [path.basename(s.imageUrl), s.id]));
    for (const s of now) {
      const [posX, posY] = points[path.basename(s.imageUrl)] ?? [null, null];
      await tx.scene.update({ where: { id: s.id }, data: { posX, posY } });
    }
    const placed = Object.keys(points).flatMap((f) => ids.get(f) ?? []);
    // An unplaced room keeps its guessed doors, otherwise it would drop out of the tour.
    await tx.hotspot.deleteMany({ where: { auto: true, sceneId: { in: placed }, targetSceneId: { in: placed } } });
    await tx.hotspot.createMany({ data: newDoors(doors, ids, now.flatMap((s) => s.hotspots)) });
  });
  return { status: "done" };
}

/** Matched doors as rows, minus any the photographer already placed by hand. */
export function newDoors(doors: Door[], ids: Map<string, string>, existing: { sceneId: string; targetSceneId: string; auto: boolean }[]) {
  const byHand = new Set(existing.filter((h) => !h.auto).map((h) => `${h.sceneId}>${h.targetSceneId}`));
  return doors.flatMap(({ from, to, yaw, pitch }) => {
    const sceneId = ids.get(from);
    const targetSceneId = ids.get(to);
    if (!sceneId || !targetSceneId || byHand.has(`${sceneId}>${targetSceneId}`)) return [];
    return [{ sceneId, targetSceneId, yaw, pitch, auto: true }];
  });
}
