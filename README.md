<img src="assets/icon.svg" width="64" height="64" alt="">

# ender-lens

360 virtual tours and real estate photos for Ender Photobooth: a studio website, private client tour links, and a studio dashboard.

| Folder | What | Stack |
| --- | --- | --- |
| `be/` | API, auth, uploads | Hono, Prisma 7, Postgres, Better Auth |
| `web/` | Public site, client pages, studio dashboard | Next.js 16, Tailwind 4, Photo Sphere Viewer |
| `mobile/` | Capture app (next) | Expo |

## Run locally

Needs Node 22, pnpm and a local Postgres.

```bash
# backend (http://localhost:4000)
cd be
cp .env.example .env          # edit DATABASE_URL if needed
createdb ender_lens
pnpm install && pnpm db:push
pnpm db:seed                  # owner login + 2 demo tours from CC0 360 photos (polyhaven.com)
python3.12 -m venv placement/.venv && placement/.venv/bin/pip install -r placement/requirements.txt   # photo matching
pnpm dev

# website (http://localhost:3000)
cd web
pnpm install && pnpm dev

# capture app (Expo Go on a phone on the same Wi-Fi as the laptop)
cd mobile
pnpm install && pnpm start    # scan the QR code with the iPhone camera
```

The app talks to the backend on the laptop that serves it (port 4000), so `be` must be running. Set `EXPO_PUBLIC_API_URL` to point it somewhere else. The 360 viewer is bundled into `mobile/assets/viewer/psv.txt`; rebuild it with `pnpm build:viewer` after updating Photo Sphere Viewer or three, or editing `web/lib/tour-motion.ts` (how tours move, shared by both).

**Automatic arrows.** `be/placement` matches a home's 360 photos to each other (COLMAP), works out where each one was taken, and links nearby points. It runs on the backend after a capture session is uploaded, or from "Place arrows automatically" in the studio; about a minute and a half for 12 photos on an M3. Shoot 1 to 2 m apart, with one photo in each doorway; photos that can't be matched keep their hand-placed arrows. Without the Python setup everything else still works.

Studio login: `http://localhost:3000/studio` with `OWNER_EMAIL` / `OWNER_PASSWORD` from `be/.env` (dev default `owner@ender.local` / `enderlens123`). Public sign-up is off; owners are created by the seed script.

## Pages

- `/` services, live tour, recent work, book-a-call
- `/portfolio`, `/portfolio/<slug>` homes the client agreed to show
- `/book` inquiry form (lands in Studio, Inquiries)
- `/p/<token>` private client page: photos, 360 tour, floor plan, share link, embed code, QR
- `/embed/<token>` bare tour for `<iframe>` on other websites
- `/studio` projects: upload rooms, link rooms by clicking doors, place rooms on the floor plan, photos, cover, go live

## Checks

```bash
cd be && pnpm typecheck && pnpm test
cd web && pnpm lint && pnpm build
cd mobile && pnpm typecheck && pnpm lint
```
