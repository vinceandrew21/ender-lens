import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

// In Expo Go the bundle comes from the laptop, so the API is that same machine on port 4000.
// shortcut: LAN dev only; set EXPO_PUBLIC_API_URL to the Railway URL when going live.
const devHost = (Constants.expoConfig?.hostUri ?? "localhost").split(":")[0];
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${devHost}:4000`;
// The website clients open (the showcase). shortcut: the laptop's dev server; set EXPO_PUBLIC_WEB_URL to the real domain when live.
export const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL ?? `http://${devHost}:3000`;

export const authClient = createAuthClient({
  baseURL: `${API_URL}/api/auth`,
  plugins: [expoClient({ scheme: "enderlens", storagePrefix: "enderlens", storage: SecureStore })],
});
