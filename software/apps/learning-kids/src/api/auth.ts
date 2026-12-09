import { API_URL } from "../config";

export type Role = "ADMIN" | "TEACHER" | "STUDENT";

export type User = {
  _id: string;
  name: string;
  username: string;
  role: Role;
  email?: string;
};

type AuthResponse = {
  message?: string;
  data?: { user?: User; token?: string } | User;
  error?: string;
};

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  }).catch(() => { throw new Error("No hay conexión con el servidor. Revisa tu internet e intenta otra vez."); });
  const json = (await res.json().catch(() => ({}))) as AuthResponse & T;
  if (!res.ok) {
    const msg = (json as AuthResponse).message || `Error ${res.status}`;
    throw Object.assign(new Error(msg), { status: res.status });
  }
  return json as T;
}

export async function login(username: string, password: string) {
  return request<{ message: string; data: { user: User; token: string } }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function register(payload: {
  name: string;
  username: string;
  password: string;
  role: "STUDENT" | "TEACHER";
  email?: string;
  teacherCode?: string;
}) {
  return request<{ message: string; data: { user: User; token: string } }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function me(token: string) {
  return request<{ message: string; data: User }>("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
}
