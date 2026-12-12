import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
import { env } from "./env.js";

export const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) });

// shortcut: one studio for now (only the owners log in); map users to studios when other photographers join.
export async function getStudio() {
  return (await prisma.studio.findFirst()) ?? prisma.studio.create({ data: { name: "Ender Photobooth" } });
}
