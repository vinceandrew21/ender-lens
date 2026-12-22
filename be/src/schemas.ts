import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => text(max).optional().nullable().transform((v) => (v ? v : null));

export const inquirySchema = z.object({
  name: text(120).min(1, "Name is required"),
  contact: text(160).min(5, "Add a phone number or email"),
  service: optionalText(80),
  propertyCity: optionalText(120),
  preferredDate: optionalText(60),
  message: optionalText(2000),
  // Honeypot: real people never fill this hidden field.
  website: z.string().max(0).optional(),
});

export const projectSchema = z.object({
  title: text(160).min(1, "Title is required"),
  clientName: optionalText(160),
  address: optionalText(300),
  city: optionalText(120),
  propertyType: optionalText(80),
  description: optionalText(4000),
  published: z.boolean().optional(),
  inPortfolio: z.boolean().optional(),
});

export const sceneUpdateSchema = z.object({
  name: text(80).min(1).optional(),
  isStart: z.boolean().optional(),
  sort: z.number().int().optional(),
  mapX: z.number().min(0).max(1).nullable().optional(),
  mapY: z.number().min(0).max(1).nullable().optional(),
});

export const hotspotSchema = z.object({
  targetSceneId: z.string().min(1),
  yaw: z.number().min(-Math.PI * 2).max(Math.PI * 2),
  pitch: z.number().min(-Math.PI / 2).max(Math.PI / 2),
  auto: z.boolean().optional(),
});

export const inquiryStatusSchema = z.object({ status: z.enum(["new", "contacted", "booked", "closed"]) });

export function slugify(title: string) {
  const base = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  return base || "project";
}
