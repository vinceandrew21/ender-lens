import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { nanoid } from "nanoid";
import { auth } from "../auth.js";
import { getStudio, prisma } from "../db.js";
import { placementState, startPlacement } from "../placement.js";
import { hotspotSchema, inquiryStatusSchema, projectSchema, sceneUpdateSchema, slugify } from "../schemas.js";
import { tourInclude } from "../serialize.js";
import { removeProjectUploads, removeUpload, saveImage } from "../storage.js";

type Vars = { Variables: { studioId: string } };

const notFound = { error: "Not found" } as const;

export const studioRoutes = new Hono<Vars>()
  .use(async (c, next) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: "Sign in required" }, 401);
    c.set("studioId", (await getStudio()).id);
    await next();
  })

  // ---- projects ----
  .get("/projects", async (c) =>
    c.json(
      await prisma.project.findMany({
        where: { studioId: c.var.studioId },
        orderBy: { updatedAt: "desc" },
        include: { _count: { select: { scenes: true, photos: true } } },
      }),
    ),
  )
  .post("/projects", zValidator("json", projectSchema), async (c) => {
    const data = c.req.valid("json");
    const project = await prisma.project.create({
      data: {
        ...data,
        studioId: c.var.studioId,
        slug: `${slugify(data.title)}-${nanoid(6).toLowerCase()}`,
        shareToken: nanoid(24),
      },
    });
    return c.json(project, 201);
  })
  .get("/projects/:id", async (c) => {
    const p = await ownProject(c.req.param("id"), c.var.studioId, tourInclude);
    return p ? c.json(p) : c.json(notFound, 404);
  })
  .patch("/projects/:id", zValidator("json", projectSchema.partial()), async (c) => {
    if (!(await ownProject(c.req.param("id"), c.var.studioId))) return c.json(notFound, 404);
    return c.json(await prisma.project.update({ where: { id: c.req.param("id") }, data: c.req.valid("json") }));
  })
  .delete("/projects/:id", async (c) => {
    if (!(await ownProject(c.req.param("id"), c.var.studioId))) return c.json(notFound, 404);
    await prisma.project.delete({ where: { id: c.req.param("id") } });
    await removeProjectUploads(c.req.param("id"));
    return c.body(null, 204);
  })
  // Old link stops working; use when a link was sent to the wrong person.
  .post("/projects/:id/rotate-link", async (c) => {
    if (!(await ownProject(c.req.param("id"), c.var.studioId))) return c.json(notFound, 404);
    return c.json(await prisma.project.update({ where: { id: c.req.param("id") }, data: { shareToken: nanoid(24) } }));
  })
  // Works out where each 360 photo was taken and links them; takes minutes, so poll the GET.
  .post("/projects/:id/place", async (c) => {
    const id = c.req.param("id");
    if (!(await ownProject(id, c.var.studioId))) return c.json(notFound, 404);
    if ((await prisma.scene.count({ where: { projectId: id } })) < 2) return c.json({ error: "Add at least two 360 photos first" }, 400);
    startPlacement(id);
    return c.json(placementState(id), 202);
  })
  .get("/projects/:id/place", async (c) => {
    const id = c.req.param("id");
    return (await ownProject(id, c.var.studioId)) ? c.json(placementState(id)) : c.json(notFound, 404);
  })
  .post("/projects/:id/:kind{cover|floorplan}", async (c) => {
    const id = c.req.param("id");
    const project = await ownProject(id, c.var.studioId);
    if (!project) return c.json(notFound, 404);
    const url = await saveImage((await c.req.parseBody()).file, id);
    const field = c.req.param("kind") === "cover" ? "coverUrl" : "floorplanUrl";
    const updated = await prisma.project.update({ where: { id }, data: { [field]: url } });
    // The cover can be one of the project's photos or rooms; only drop the old file if nothing else uses it.
    const old = project[field];
    if (old && !(await fileInUse(id, old))) await removeUpload(old);
    return c.json(updated);
  })

  // ---- photos ----
  .post("/projects/:id/photos", async (c) => {
    const id = c.req.param("id");
    if (!(await ownProject(id, c.var.studioId))) return c.json(notFound, 404);
    const body = await c.req.parseBody({ all: true });
    const files = [body.file].flat();
    const count = await prisma.photo.count({ where: { projectId: id } });
    const photos = [];
    for (const [i, file] of files.entries()) {
      photos.push(await prisma.photo.create({ data: { projectId: id, url: await saveImage(file, id), sort: count + i } }));
    }
    return c.json(photos, 201);
  })
  .delete("/photos/:id", async (c) => {
    const photo = await prisma.photo.findFirst({ where: { id: c.req.param("id"), project: { studioId: c.var.studioId } } });
    if (!photo) return c.json(notFound, 404);
    await prisma.photo.delete({ where: { id: photo.id } });
    if (!(await fileInUse(photo.projectId, photo.url))) await removeUpload(photo.url);
    return c.body(null, 204);
  })

  // ---- 360 scenes ----
  .post("/projects/:id/scenes", async (c) => {
    const id = c.req.param("id");
    if (!(await ownProject(id, c.var.studioId))) return c.json(notFound, 404);
    const body = await c.req.parseBody();
    const count = await prisma.scene.count({ where: { projectId: id } });
    const name = typeof body.name === "string" && body.name.trim() ? body.name.trim().slice(0, 80) : `Room ${count + 1}`;
    const scene = await prisma.scene.create({
      data: { projectId: id, name, imageUrl: await saveImage(body.file, id), sort: count, isStart: count === 0 },
    });
    return c.json(scene, 201);
  })
  .patch("/scenes/:id", zValidator("json", sceneUpdateSchema), async (c) => {
    const scene = await ownScene(c.req.param("id"), c.var.studioId);
    if (!scene) return c.json(notFound, 404);
    const data = c.req.valid("json");
    const updated = await prisma.$transaction(async (tx) => {
      // Only one start room per tour.
      if (data.isStart) {
        await tx.scene.updateMany({ where: { projectId: scene.projectId, NOT: { id: scene.id } }, data: { isStart: false } });
      }
      return tx.scene.update({ where: { id: scene.id }, data });
    });
    return c.json(updated);
  })
  .delete("/scenes/:id", async (c) => {
    const scene = await ownScene(c.req.param("id"), c.var.studioId);
    if (!scene) return c.json(notFound, 404);
    await prisma.scene.delete({ where: { id: scene.id } });
    if (!(await fileInUse(scene.projectId, scene.imageUrl))) await removeUpload(scene.imageUrl);
    return c.body(null, 204);
  })
  .post("/scenes/:id/hotspots", zValidator("json", hotspotSchema), async (c) => {
    const scene = await ownScene(c.req.param("id"), c.var.studioId);
    const data = c.req.valid("json");
    const target = scene && (await prisma.scene.findFirst({ where: { id: data.targetSceneId, projectId: scene.projectId } }));
    if (!scene || !target || target.id === scene.id) return c.json({ error: "Pick another room in this tour" }, 400);
    return c.json(await prisma.hotspot.create({ data: { ...data, sceneId: scene.id } }), 201);
  })
  .delete("/hotspots/:id", async (c) => {
    const hotspot = await prisma.hotspot.findFirst({
      where: { id: c.req.param("id"), scene: { project: { studioId: c.var.studioId } } },
    });
    if (!hotspot) return c.json(notFound, 404);
    await prisma.hotspot.delete({ where: { id: hotspot.id } });
    return c.body(null, 204);
  })

  // ---- inquiries ----
  .get("/inquiries", async (c) => c.json(await prisma.inquiry.findMany({ orderBy: { createdAt: "desc" } })))
  .patch("/inquiries/:id", zValidator("json", inquiryStatusSchema), async (c) => {
    const found = await prisma.inquiry.findUnique({ where: { id: c.req.param("id") } });
    if (!found) return c.json(notFound, 404);
    return c.json(await prisma.inquiry.update({ where: { id: found.id }, data: c.req.valid("json") }));
  });

function ownProject<I extends object>(id: string, studioId: string, include?: I) {
  return prisma.project.findFirst({ where: { id, studioId }, ...(include ? { include } : {}) });
}

// A URL can be shared, e.g. the cover set to a room's 360 photo.
async function fileInUse(projectId: string, url: string) {
  const [photos, scenes, projects] = await Promise.all([
    prisma.photo.count({ where: { projectId, url } }),
    prisma.scene.count({ where: { projectId, imageUrl: url } }),
    prisma.project.count({ where: { id: projectId, OR: [{ coverUrl: url }, { floorplanUrl: url }] } }),
  ]);
  return photos + scenes + projects > 0;
}

function ownScene(id: string, studioId: string) {
  return prisma.scene.findFirst({ where: { id, project: { studioId } } });
}
