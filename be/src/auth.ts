import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db.js";
import { env } from "./env.js";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  basePath: "/api/auth",
  trustedOrigins: [env.WEB_ORIGIN],
  // Studio-only: accounts are created by scripts/seed.ts, never by public sign-up.
  emailAndPassword: { enabled: true, disableSignUp: true },
});
