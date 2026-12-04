import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const doc = parse(
  readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
) as any;

describe("contrato de grupos y proyectos", () => {
  it("declara las rutas principales", () => {
    for (const path of [
      "/groups",
      "/groups/join",
      "/groups/{id}/members",
      "/projects",
      "/projects/{id}/publish",
      "/projects/{id}/assignments",
      "/projects/{id}/topics",
      "/topics/{id}"
    ]) {
      expect(doc.paths[path], path).toBeDefined();
    }
  });

  it("Group exige código de unión y docente", () => {
    expect(doc.components.schemas.Group.required).toEqual(
      expect.arrayContaining(["joinCode", "teacherId"])
    );
  });

  it("Project declara los estados de Fase 1", () => {
    expect(doc.components.schemas.Project.properties.status.enum).toEqual([
      "DRAFT",
      "PUBLISHED",
      "ARCHIVED"
    ]);
  });
});
