import { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";
import { HTTPException } from "hono/http-exception";
import { auth } from "./auth.js";
import { env } from "./env.js";
import { publicRoutes } from "./routes/public.js";
import { studioRoutes } from "./routes/studio.js";
import { UploadError } from "./storage.js";

export const app = new Hono()
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .route("/api/public", publicRoutes)
  .route("/api/studio", studioRoutes)
  .use("/uploads/*", serveStatic({ root: "./", rewriteRequestPath: (p) => p.replace(/^\/uploads/, `/${env.UPLOAD_DIR}`) }))
  .get("/health", (c) => c.json({ ok: true }));

app.onError((err, c) => {
  if (err instanceof UploadError) return c.json({ error: err.message }, 400);
  if (err instanceof HTTPException) return err.getResponse();
  console.error(err);
  return c.json({ error: "Something went wrong" }, 500);
});
