import { api, unwrap } from "@learning-kids/contrato";
import type { components } from "@learning-kids/contrato";

export type Group = components["schemas"]["Group"];

export async function listGroups(): Promise<Group[]> {
  const result = await api.GET("/groups");
  const body = await unwrap(result);
  return body.data;
}
