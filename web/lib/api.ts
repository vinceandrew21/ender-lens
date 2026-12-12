// Server-side calls go straight to the backend; the browser uses the /api rewrite.
const base = typeof window === "undefined" ? (process.env.API_URL ?? "http://localhost:4000") : "";

export type Hotspot = { id: string; targetSceneId: string; yaw: number; pitch: number };
export type Scene = { id: string; name: string; imageUrl: string; isStart: boolean; mapX: number | null; mapY: number | null; hotspots: Hotspot[] };
export type Photo = { id: string; url: string; caption: string | null };
export type Tour = {
  slug: string;
  title: string;
  clientName: string | null;
  city: string | null;
  propertyType: string | null;
  description: string | null;
  coverUrl: string | null;
  floorplanUrl: string | null;
  photos: Photo[];
  scenes: Scene[];
};
export type PortfolioItem = Pick<Tour, "slug" | "title" | "city" | "propertyType" | "coverUrl"> & {
  _count: { scenes: number; photos: number };
};

export async function getJson<T>(path: string): Promise<T | null> {
  // shortcut: no backend is deployed yet, so an unreachable API reads as "nothing here"; remove once be/ is hosted.
  const res = await fetch(`${base}${path}`, { cache: "no-store" }).catch(() => null);
  if (!res || res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} on ${path}`);
  return res.json() as Promise<T>;
}
