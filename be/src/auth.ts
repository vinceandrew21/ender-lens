import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { expo } from "@better-auth/expo";
import { prisma } from "./db.js";
import { env } from "./env.js";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  basePath: "/api/auth",
  trustedOrigins: [
    env.WEB_ORIGIN,
    "enderlens://",
    // Expo Go on the LAN while developing the capture app; never trusted in production.
    ...(process.env.NODE_ENV === "production" ? [] : ["exp://", "exp://**", "exp://192.168.*.*:*/**"]),
  ],
  plugins: [expo()],
  // Studio-only: accounts are created by scripts/seed.ts, never by public sign-up.
  emailAndPassword: { enabled: true, disableSignUp: true },
});
