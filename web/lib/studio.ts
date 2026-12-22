"use client";

import type { Hotspot, Photo } from "./api";

export type StudioScene = { id: string; name: string; imageUrl: string; isStart: boolean; sort: number; mapX: number | null; mapY: number | null; posX: number | null; hotspots: Hotspot[] };
export type StudioProject = {
  id: string;
  slug: string;
  title: string;
  clientName: string | null;
  address: string | null;
  city: string | null;
  propertyType: string | null;
  description: string | null;
  coverUrl: string | null;
  floorplanUrl: string | null;
  shareToken: string;
  published: boolean;
  inPortfolio: boolean;
  updatedAt: string;
  photos: Photo[];
  scenes: StudioScene[];
  _count?: { scenes: number; photos: number };
};
export type Placement = { status: "idle" | "running" | "done" | "failed"; error?: string };
export type Inquiry = { id: string; name: string; contact: string; service: string | null; propertyCity: string | null; preferredDate: string | null; message: string | null; status: string; createdAt: string };

/** Calls the studio API; on an expired session it sends the user to the login page. */
export async function studio<T = unknown>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(`/api/studio${path}`, {
    ...rest,
    ...(json !== undefined && { body: JSON.stringify(json), headers: { "content-type": "application/json" } }),
  });
  if (res.status === 401) {
    // Full reload on purpose: drops any stale studio state after the session expired.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/studio/login";
    throw new Error("Sign in required");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error?.issues?.[0]?.message ?? data?.error ?? "Something went wrong");
  }
  return (res.status === 204 ? null : await res.json()) as T;
}

export function upload<T>(path: string, files: File[] | File, extra: Record<string, string> = {}) {
  const form = new FormData();
  for (const f of [files].flat()) form.append("file", f);
  for (const [k, v] of Object.entries(extra)) form.append(k, v);
  return studio<T>(path, { method: "POST", body: form });
}
