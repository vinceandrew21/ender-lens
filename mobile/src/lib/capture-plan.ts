// Pure logic for an on-site capture session (no React Native imports, so it runs under node --test).

export type CapturedRoom = {
  key: string;
  name: string;
  /** Copy of the photo in the app's documents folder, so the session survives the app closing. */
  uri: string;
  type: string;
  /** The room the photographer walked in from; becomes a pair of doors. */
  from: string | null;
  /** Set once uploaded, so a retried upload skips it. */
  serverId?: string;
};

export type Session = { rooms: CapturedRoom[]; doorsDone: string[] };

export const ROOM_NAMES = ["Sala", "Kitchen", "Dining", "Bedroom", "Master bedroom", "CR", "Hallway", "Stairs", "Balcony", "Laundry", "Garage"];

/** "Bedroom" → "Bedroom 2" when a Bedroom already exists, so every room has a distinct name in the tour. */
export function uniqueName(name: string, taken: string[]): string {
  const base = name.trim() || "Room";
  const lower = new Set(taken.map((t) => t.toLowerCase()));
  if (!lower.has(base.toLowerCase())) return base;
  let n = 2;
  while (lower.has(`${base} ${n}`.toLowerCase())) n++;
  return `${base} ${n}`;
}

/** "Sala 3" → "Sala", so "another spot in this room" continues the same room's numbering. */
export const baseName = (name: string) => name.replace(/\s+\d+$/, "");

export type PlannedDoor = { id: string; from: string; to: string; yaw: number; pitch: number };

/**
 * Each "walked in from" link becomes two doors: ahead in the previous room, behind you in the new one.
 * shortcut: the camera's heading isn't known yet, so doors sit straight ahead / behind; touch them up in the room screen.
 * Upgrade with the X3's gyro data once the SDK is in.
 */
export function plannedDoors(rooms: CapturedRoom[]): PlannedDoor[] {
  const keys = new Set(rooms.map((r) => r.key));
  const outgoing = new Map<string, number>();
  return rooms.flatMap((r) => {
    if (!r.from || !keys.has(r.from)) return [];
    // Several rooms entered from the same room get spread out so their doors don't stack on one spot.
    const n = outgoing.get(r.from) ?? 0;
    outgoing.set(r.from, n + 1);
    return [
      { id: `${r.from}>${r.key}`, from: r.from, to: r.key, yaw: SPREAD[n % SPREAD.length], pitch: -0.35 },
      { id: `${r.key}>${r.from}`, from: r.key, to: r.from, yaw: Math.PI, pitch: -0.35 },
    ];
  });
}

// Ahead, right, left, then the diagonals; "behind" (π) stays free for the way back.
const SPREAD = [0, Math.PI / 2, -Math.PI / 2, Math.PI / 4, -Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4];

/** Removing a room re-points anything that came from it to where it came from, so the chain stays connected. */
export function removeRoom(rooms: CapturedRoom[], key: string): CapturedRoom[] {
  const gone = rooms.find((r) => r.key === key);
  return rooms.filter((r) => r.key !== key).map((r) => (r.from === key ? { ...r, from: gone?.from ?? null } : r));
}
