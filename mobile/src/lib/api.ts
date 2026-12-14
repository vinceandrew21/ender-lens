import { File, UploadType } from "expo-file-system";
import { API_URL, authClient } from "./auth";

// Mirrors web/lib/studio.ts StudioProject, minus what the app doesn't show yet.
export type Hotspot = { id: string; targetSceneId: string; yaw: number; pitch: number };
export type Scene = { id: string; name: string; imageUrl: string; isStart: boolean; mapX: number | null; mapY: number | null; hotspots: Hotspot[] };
export type Photo = { id: string; url: string };
export type Project = {
  id: string;
  title: string;
  clientName: string | null;
  address: string | null;
  city: string | null;
  propertyType: string | null;
  description: string | null;
  published: boolean;
  inPortfolio: boolean;
  shareToken: string;
  coverUrl: string | null;
  floorplanUrl: string | null;
  scenes: Scene[];
  photos: Photo[];
};
export type ProjectSummary = Omit<Project, "scenes" | "photos"> & { _count: { scenes: number; photos: number } };
export type ProjectInput = Pick<Project, "title" | "clientName" | "address" | "city" | "propertyType" | "description">;

export const unreachable = `Can't reach the studio server at ${API_URL}. Is it running, on the same Wi-Fi?`;

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    ...(json !== undefined && { body: JSON.stringify(json) }),
    // The session lives in SecureStore, not the platform cookie jar, so it is sent by hand.
    headers: { ...(json !== undefined && { "Content-Type": "application/json" }), Cookie: await authClient.getCookie(), ...rest.headers },
    credentials: "omit",
  }).catch((e: Error) => {
    // Only connection failures get the friendly message; anything else is a bug worth seeing.
    throw /fetch failed|network request failed|could not connect/i.test(e.message) ? new Error(unreachable) : e;
  });
  if (res.status === 401) {
    // Session expired on the server: drop the local one so the layout shows the sign-in screen.
    await authClient.signOut().catch(() => {});
    throw new Error("Signed out. Please sign in again.");
  }
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string | { issues?: { message: string }[] } } | null;
    const err = data?.error;
    throw new Error((typeof err === "string" ? err : err?.issues?.[0]?.message) ?? `Request failed (${res.status})`);
  }
  return (res.status === 204 ? null : await res.json()) as T;
}

/** A picked or bundled image on the phone, ready to upload. */
export type LocalImage = { uri: string; name: string; type: string };

/**
 * Uploads one file as multipart "file" (the API reads that part), reporting 0–1 progress.
 * Uses the native uploader rather than fetch: it streams from disk and reports progress, which matters for 10–30 MB 360 photos.
 */
export async function upload<T>(path: string, file: LocalImage, params: Record<string, string> = {}, onProgress?: (fraction: number) => void): Promise<T> {
  const res = await new File(file.uri)
    .upload(`${API_URL}${path}`, {
      uploadType: UploadType.MULTIPART,
      fieldName: "file",
      mimeType: file.type,
      parameters: params,
      headers: { Cookie: await authClient.getCookie() },
      sessionType: "foreground",
      onProgress: ({ bytesSent, totalBytes }) => totalBytes > 0 && onProgress?.(Math.min(bytesSent / totalBytes, 1)),
    })
    .catch(() => {
      throw new Error(unreachable);
    });
  if (res.status === 401) {
    await authClient.signOut().catch(() => {});
    throw new Error("Signed out. Please sign in again.");
  }
  const data = JSON.parse(res.body || "null");
  if (res.status >= 400) throw new Error(data?.error ?? `Upload failed (${res.status})`);
  return data as T;
}

/** Uploaded files come back as /uploads/... paths on the API host. */
export const fileUrl = (path: string) => `${API_URL}${path}`;
