import { mkdir, writeFile } from "node:fs/promises";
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
