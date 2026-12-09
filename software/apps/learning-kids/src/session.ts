import { Alert, Platform } from "react-native";
import type { User } from "./api/auth";

const KEY = "lk_session";
export type Session = { token: string; user: User };

export function readSession(): Session | null {
  if (Platform.OS !== "web") return null;
  try { return JSON.parse(window.localStorage.getItem(KEY) || "null"); } catch { return null; }
}

export function saveSession(session: Session | null) {
  if (Platform.OS !== "web") return;
  try {
    if (session) window.localStorage.setItem(KEY, JSON.stringify(session));
    else window.localStorage.removeItem(KEY);
  } catch {}
}

// La API no guarda si el alumno es niña o niño: se recuerda en este dispositivo.
export type AvatarKind = "nina" | "nino";
const avatarKey = (userId: string) => `lk_avatar_${userId}`;

export function readAvatar(userId: string | undefined): AvatarKind | null {
  if (Platform.OS !== "web" || !userId) return null;
  try {
    const value = window.localStorage.getItem(avatarKey(userId));
    return value === "nina" || value === "nino" ? value : null;
  } catch { return null; }
}

export function saveAvatar(userId: string, kind: AvatarKind) {
  if (Platform.OS !== "web") return;
  try { window.localStorage.setItem(avatarKey(userId), kind); } catch {}
}

// Alert.alert no muestra nada en la web.
export function notify(title: string, message: string) {
  if (Platform.OS === "web") window.alert(`${title}\n${message}`);
  else Alert.alert(title, message);
}
