import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

// In Expo Go the bundle comes from the laptop, so the API is that same machine on port 4000.
// shortcut: LAN dev only; set EXPO_PUBLIC_API_URL to the Railway URL when going live.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? `http://${(Constants.expoConfig?.hostUri ?? "localhost").split(":")[0]}:4000`;

export const authClient = createAuthClient({
  baseURL: `${API_URL}/api/auth`,
  plugins: [expoClient({ scheme: "enderlens", storagePrefix: "enderlens", storage: SecureStore })],
});
