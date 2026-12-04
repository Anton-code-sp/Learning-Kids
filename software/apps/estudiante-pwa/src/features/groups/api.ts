import { api, unwrap } from "@learning-kids/contrato";
import type { components } from "@learning-kids/contrato";

export type Group = components["schemas"]["Group"];

export async function joinGroup(body: components["schemas"]["JoinGroupRequest"]): Promise<Group> {
  const result = await api.POST("/groups/join", { body });
  const envelope = await unwrap(result);
  return envelope.data;
}
