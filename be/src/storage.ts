import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { nanoid } from "nanoid";
import { env } from "./env.js";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
// 8K 360 photos are ~10–30 MB.
export const MAX_BYTES = 40 * 1024 * 1024;

export class UploadError extends Error {}

// shortcut: files live on local disk under UPLOAD_DIR; move to Cloudflare R2/S3 before production.
export async function saveImage(file: unknown, folder: string): Promise<string> {
  if (!(file instanceof File)) throw new UploadError("No file uploaded");
  const ext = TYPES[file.type];
  if (!ext) throw new UploadError("Only JPG, PNG or WebP images are allowed");
  if (file.size > MAX_BYTES) throw new UploadError("Image is larger than 40 MB");
  const name = `${nanoid(16)}.${ext}`;
  const dir = path.join(env.UPLOAD_DIR, folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${folder}/${name}`;
}

/** Disk path for an /uploads/... URL, or null if it points anywhere outside the upload folder. */
export function uploadPath(url: string | null | undefined, root = env.UPLOAD_DIR): string | null {
  if (!url?.startsWith("/uploads/")) return null;
  const base = path.resolve(root);
  const full = path.resolve(base, url.slice("/uploads/".length));
  return full.startsWith(base + path.sep) ? full : null;
}

/** Best effort: a missing file is fine, and a failed delete only leaves a stray file, never breaks the request. */
export async function removeUpload(url: string | null | undefined) {
  const file = uploadPath(url);
  if (file) await rm(file, { force: true }).catch((e) => console.error("Couldn't remove upload", file, e));
}

/** Every file of a project lives in its own folder (saveImage's `folder`), so deleting the project removes the folder. */
export async function removeProjectUploads(projectId: string) {
  const dir = uploadPath(`/uploads/${projectId}`);
  if (dir) await rm(dir, { recursive: true, force: true }).catch((e) => console.error("Couldn't remove uploads", dir, e));
}
