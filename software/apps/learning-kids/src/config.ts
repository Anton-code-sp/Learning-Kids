import { Platform } from "react-native";

const fromEnv = (process.env.EXPO_PUBLIC_API_URL as string | undefined)?.replace(/\/$/, "");

// Web publicada: la app y la API comparten dirección, funciona en cualquier red.
// Web en desarrollo: la API corre en la misma máquina que sirve la página, en el
// puerto 3000; se usa el mismo host para no depender de una IP fija que cambia
// al cambiar de red (sirve igual con localhost o con la IP de la PC).
// Expo Go (celular): se usa EXPO_PUBLIC_API_URL con la IP actual de la PC.
const webUrl = () =>
  __DEV__
    ? `${window.location.protocol}//${window.location.hostname}:3000/api`
    : `${window.location.origin}/api`;

export const API_URL =
  Platform.OS === "web" ? webUrl() : fromEnv || "http://localhost:3000/api";
