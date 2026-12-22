import { Directory, File, Paths } from "expo-file-system";
import { api, upload, type Scene } from "./api";
import { plannedDoors, type CapturedRoom, type Session } from "./capture-plan";

// A session is saved on the phone (photos copied into the app's documents folder plus a JSON file), so a shoot in a
// house with weak signal survives the app closing, and uploads only when the photographer taps Finish.
const dir = (projectId: string) => new Directory(Paths.document, "capture", projectId);
const sessionFile = (projectId: string) => new File(dir(projectId), "session.json");

export async function loadSession(projectId: string): Promise<Session> {
  const f = sessionFile(projectId);
  return f.exists ? (JSON.parse(await f.text()) as Session) : { rooms: [], doorsDone: [] };
}

export async function saveSession(projectId: string, session: Session) {
  dir(projectId).create({ intermediates: true, idempotent: true });
  await sessionFile(projectId).write(JSON.stringify(session));
}

export function clearSession(projectId: string) {
  const d = dir(projectId);
  if (d.exists) d.delete();
}

/** Copies a just-captured photo into the session folder; the picker's and asset cache's copies can be cleaned up by the OS. */
export async function keepPhoto(projectId: string, uri: string, key: string): Promise<string> {
  dir(projectId).create({ intermediates: true, idempotent: true });
  const dest = new File(dir(projectId), `${key}.jpg`);
  if (dest.exists) dest.delete();
  await new File(uri).copy(dest);
  return dest.uri;
}

/**
 * Uploads rooms not yet sent, then the doors between them. Progress is saved after every step,
 * so if the signal drops, tapping Finish again continues where it stopped.
 */
export async function uploadSession(projectId: string, start: Session, onProgress: (label: string, fraction: number) => void): Promise<void> {
  const session: Session = structuredClone(start);
  const todo = session.rooms.filter((r) => !r.serverId);
  for (const [i, room] of todo.entries()) {
    const scene = await upload<Scene>(`/api/studio/projects/${projectId}/scenes`, { uri: room.uri, name: `${room.key}.jpg`, type: room.type }, { name: room.name }, (f) =>
      onProgress(`Uploading ${room.name} · ${i + 1} of ${todo.length}`, (i + f) / todo.length),
    );
    room.serverId = scene.id;
    await saveSession(projectId, session);
  }
  const ids = Object.fromEntries(session.rooms.map((r: CapturedRoom) => [r.key, r.serverId!]));
  for (const d of plannedDoors(session.rooms)) {
    if (session.doorsDone.includes(d.id)) continue;
    onProgress("Linking rooms", 1);
    await api(`/api/studio/scenes/${ids[d.from]}/hotspots`, { method: "POST", json: { targetSceneId: ids[d.to], yaw: d.yaw, pitch: d.pitch, auto: true } });
    session.doorsDone.push(d.id);
    await saveSession(projectId, session);
  }
  // Swaps the guessed doors for matched ones in the background. The tour already works without it, so a failure here
  // must not fail the upload; it can be started again from the studio website.
  if (session.rooms.length > 1) await api(`/api/studio/projects/${projectId}/place`, { method: "POST" }).catch(() => {});
}
