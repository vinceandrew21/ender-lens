import type { Prisma } from "../generated/prisma/client.js";

export const tourInclude = {
  photos: { orderBy: { sort: "asc" } },
  scenes: { orderBy: { sort: "asc" }, include: { hotspots: true } },
} satisfies Prisma.ProjectInclude;

type FullProject = Prisma.ProjectGetPayload<{ include: typeof tourInclude }>;

// What anyone with a link may see. Never the street address or share token.
export function toPublicTour(p: FullProject, opts: { withClient: boolean }) {
  return {
    slug: p.slug,
    title: p.title,
    clientName: opts.withClient ? p.clientName : null,
    city: p.city,
    propertyType: p.propertyType,
    description: p.description,
    coverUrl: p.coverUrl,
    floorplanUrl: p.floorplanUrl,
    photos: p.photos.map(({ id, url, caption }) => ({ id, url, caption })),
    scenes: p.scenes.map(({ id, name, imageUrl, isStart, mapX, mapY, hotspots }) => ({
      id,
      name,
      imageUrl,
      isStart,
      mapX,
      mapY,
      hotspots: hotspots.map(({ id, targetSceneId, yaw, pitch }) => ({ id, targetSceneId, yaw, pitch })),
    })),
  };
}
