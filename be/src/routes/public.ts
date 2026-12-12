import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { prisma } from "../db.js";
import { inquirySchema } from "../schemas.js";
import { toPublicTour, tourInclude } from "../serialize.js";

export const publicRoutes = new Hono()
  .get("/portfolio", async (c) => {
    const projects = await prisma.project.findMany({
      where: { published: true, inPortfolio: true },
      orderBy: { createdAt: "desc" },
      select: {
        slug: true,
        title: true,
        city: true,
        propertyType: true,
        coverUrl: true,
        _count: { select: { scenes: true, photos: true } },
      },
    });
    return c.json(projects);
  })
  .get("/portfolio/:slug", async (c) => {
    const p = await prisma.project.findFirst({
      where: { slug: c.req.param("slug"), published: true, inPortfolio: true },
      include: tourInclude,
    });
    return p ? c.json(toPublicTour(p, { withClient: false })) : c.json({ error: "Not found" }, 404);
  })
  .get("/share/:token", async (c) => {
    const p = await prisma.project.findFirst({
      where: { shareToken: c.req.param("token"), published: true },
      include: tourInclude,
    });
    return p ? c.json(toPublicTour(p, { withClient: true })) : c.json({ error: "Not found" }, 404);
  })
  // shortcut: honeypot only, no rate limit; add one (e.g. per-IP in Redis) if spam shows up.
  .post("/inquiries", zValidator("json", inquirySchema), async (c) => {
    const { website, ...data } = c.req.valid("json");
    const inquiry = await prisma.inquiry.create({ data, select: { id: true } });
    return c.json(inquiry, 201);
  });
