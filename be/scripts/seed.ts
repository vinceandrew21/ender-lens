// Seeds the owner login and two demo projects built from CC0 360 photos (polyhaven.com),
// so the site works before the studio owns a 360 camera. Run: pnpm db:seed [--reset]
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { nanoid } from "nanoid";
import sharp from "sharp";
import { hashPassword } from "better-auth/crypto";
import { getStudio, prisma } from "../src/db.js";
import { env } from "../src/env.js";

const email = process.env.OWNER_EMAIL ?? "owner@ender.local";
const password = process.env.OWNER_PASSWORD ?? "enderlens123";

type Room = { name: string; asset: string; x: number; y: number };
const demos: { title: string; city: string; type: string; client: string; description: string; rooms: Room[]; plan: string }[] = [
  {
    title: "Lythwood Family Home",
    city: "Antipolo, Rizal",
    type: "House and lot",
    client: "Demo Client A",
    description: "Two-storey family home with a sunlit lounge, a quiet bedroom and a renovated bathroom.",
    rooms: [
      { name: "Lounge", asset: "lythwood_lounge", x: 0.3, y: 0.35 },
      { name: "Bedroom", asset: "lythwood_room", x: 0.75, y: 0.3 },
      { name: "Bathroom", asset: "modern_bathroom", x: 0.75, y: 0.75 },
      { name: "Den", asset: "wooden_lounge", x: 0.3, y: 0.75 },
    ],
    plan: "4",
  },
  {
    title: "Empty Unit, Move-in Ready",
    city: "Malolos, Bulacan",
    type: "Condominium",
    client: "Demo Client B",
    description: "Bare unit shot before turnover so buyers can picture their own layout.",
    rooms: [
      { name: "Living area", asset: "small_empty_room_1", x: 0.3, y: 0.5 },
      { name: "Bedroom", asset: "small_empty_room_2", x: 0.72, y: 0.3 },
      { name: "Hallway", asset: "small_empty_house", x: 0.72, y: 0.75 },
    ],
    plan: "3",
  },
];

async function download(asset: string): Promise<Buffer> {
  const meta = (await (await fetch(`https://api.polyhaven.com/files/${asset}`)).json()) as { tonemapped: { url: string } };
  const res = await fetch(meta.tonemapped.url);
  if (!res.ok) throw new Error(`Download failed for ${asset}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function save(buf: Buffer, folder: string, ext = "jpg") {
  const dir = path.join(env.UPLOAD_DIR, folder);
  await mkdir(dir, { recursive: true });
  const name = `${nanoid(16)}.${ext}`;
  await writeFile(path.join(dir, name), buf);
  return `/uploads/${folder}/${name}`;
}

// A flat "photo" from the low-distortion middle band of the panorama.
async function flatPhoto(pano: Buffer, offset: number) {
  const { width = 0, height = 0 } = await sharp(pano).metadata();
  const w = Math.round(width / 4);
  const h = Math.round((w * 2) / 3);
  return sharp(pano)
    .extract({ left: Math.round(width * offset) % (width - w), top: Math.round(height / 2 - h / 2), width: w, height: h })
    .resize(1600)
    .jpeg({ quality: 82 })
    .toBuffer();
}

function floorplanSvg(rooms: Room[]) {
  const cells = rooms
    .map((r) => {
      const x = (r.x < 0.5 ? 20 : 410) , y = (r.y < 0.5 ? 20 : 310);
      return `<rect x="${x}" y="${y}" width="370" height="270" fill="#fff" stroke="#1d1b2e" stroke-width="6"/>
<text x="${x + 185}" y="${y + 145}" font-family="Helvetica" font-size="26" text-anchor="middle" fill="#6b6889">${r.name}</text>`;
    })
    .join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#f4f4fb"/>${cells}</svg>`);
}

async function main() {
  const studio = await getStudio();

  if (!(await prisma.user.findUnique({ where: { email } }))) {
    const id = nanoid();
    await prisma.user.create({ data: { id, email, name: "Ender Studio", emailVerified: true } });
    await prisma.account.create({
      data: { id: nanoid(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(password) },
    });
    console.log(`Owner login: ${email} / ${password}`);
  }

  if (process.argv.includes("--reset")) await prisma.project.deleteMany({ where: { studioId: studio.id } });
  if (await prisma.project.count()) return console.log("Projects already exist; pass --reset to rebuild demos.");

  for (const demo of demos) {
    const project = await prisma.project.create({
      data: {
        studioId: studio.id,
        title: demo.title,
        slug: `${demo.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}-demo`,
        clientName: demo.client,
        city: demo.city,
        propertyType: demo.type,
        description: demo.description,
        shareToken: nanoid(24),
        published: true,
        inPortfolio: true,
      },
    });
    const sceneIds: string[] = [];
    for (const [i, room] of demo.rooms.entries()) {
      console.log(`  downloading ${room.asset}…`);
      const raw = await download(room.asset);
      const pano = await sharp(raw).resize(6144).jpeg({ quality: 85 }).toBuffer();
      const scene = await prisma.scene.create({
        data: { projectId: project.id, name: room.name, imageUrl: await save(pano, project.id), sort: i, isStart: i === 0, mapX: room.x, mapY: room.y },
      });
      sceneIds.push(scene.id);
      for (const offset of [0.1, 0.45]) {
        await prisma.photo.create({ data: { projectId: project.id, url: await save(await flatPhoto(pano, offset), project.id), caption: room.name, sort: i * 2 + (offset > 0.2 ? 1 : 0) } });
      }
      if (i === 0) await prisma.project.update({ where: { id: project.id }, data: { coverUrl: await save(await flatPhoto(pano, 0.3), project.id) } });
    }
    // Link every room to the next and back, spread around the view so arrows don't overlap.
    for (let i = 0; i < sceneIds.length; i++) {
      const next = sceneIds[(i + 1) % sceneIds.length]!;
      const prev = sceneIds[(i - 1 + sceneIds.length) % sceneIds.length]!;
      await prisma.hotspot.create({ data: { sceneId: sceneIds[i]!, targetSceneId: next, yaw: 0.6, pitch: -0.25 } });
      if (prev !== next) await prisma.hotspot.create({ data: { sceneId: sceneIds[i]!, targetSceneId: prev, yaw: -2.4, pitch: -0.25 } });
    }
    const plan = await sharp(floorplanSvg(demo.rooms)).png().toBuffer();
    await prisma.project.update({ where: { id: project.id }, data: { floorplanUrl: await save(plan, project.id, "png") } });
    console.log(`Seeded ${demo.title}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
