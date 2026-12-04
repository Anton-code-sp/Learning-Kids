import { readFileSync } from "node:fs";
import { parse } from "yaml";

export type ContractDocument = Record<string, unknown>;

export function loadContract(): ContractDocument {
  const raw = parse(readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")) as unknown;
  return raw as ContractDocument;
}

export function at(root: ContractDocument, ...path: string[]): unknown {
  return path.reduce<unknown>((value, key) => {
    if (value === null || typeof value !== "object") return undefined;
    return (value as Record<string, unknown>)[key];
  }, root);
}
