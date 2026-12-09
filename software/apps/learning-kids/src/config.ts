import { Platform } from "react-native";

// Publicada en web, la app y la API comparten dirección: funciona en cualquier red.
// En desarrollo o Expo Go se usa EXPO_PUBLIC_API_URL.
export const API_URL =
  Platform.OS === "web" && !__DEV__
    ? `${window.location.origin}/api`
    : (process.env.EXPO_PUBLIC_API_URL as string | undefined)?.replace(/\/$/, "") || "http://localhost:3000/api";
