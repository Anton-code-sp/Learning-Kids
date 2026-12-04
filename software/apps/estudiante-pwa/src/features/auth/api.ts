import { api, unwrap } from "@learning-kids/contrato";
import type { components } from "@learning-kids/contrato";

export type User = components["schemas"]["User"];

export async function login(body: components["schemas"]["LoginRequest"]): Promise<User> {
  const result = await api.POST("/auth/login", { body });
  const envelope = await unwrap(result);
  return envelope.data.user;
}

export async function register(body: components["schemas"]["RegisterRequest"]): Promise<User> {
  const result = await api.POST("/auth/register", { body });
  const envelope = await unwrap(result);
  return envelope.data.user;
}

export async function logout(): Promise<void> {
  const result = await api.POST("/auth/logout");
  await unwrap(result);
}

export async function me(): Promise<User> {
  const result = await api.GET("/auth/me");
  const envelope = await unwrap(result);
  return envelope.data;
}
