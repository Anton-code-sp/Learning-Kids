import { API_URL } from "../config";

export type ApiOptions = RequestInit & { token?: string | null };

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  }).catch(() => { throw new Error("No hay conexión con el servidor. Revisa tu internet e intenta otra vez."); });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (json as any)?.message || `Error ${res.status}`;
    throw new Error(msg);
  }
  return json as T;
}

export type ApiList<T> = { message?: string; data: T[] };
export type ApiOne<T> = { message?: string; data: T };
