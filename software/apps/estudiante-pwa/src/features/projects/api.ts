import { api, unwrap } from "@learning-kids/contrato";
import type { components } from "@learning-kids/contrato";

export type Project = components["schemas"]["Project"];

export async function listProjects(): Promise<Project[]> {
  const result = await api.GET("/projects");
  const body = await unwrap(result);
  return body.data;
}
