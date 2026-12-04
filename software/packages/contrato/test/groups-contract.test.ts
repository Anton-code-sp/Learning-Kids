import { describe, expect, it } from "vitest";
import { at, loadContract } from "./contract-doc";

const doc = loadContract();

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
      expect(at(doc, "paths", path), path).toBeDefined();
    }
  });

  it("Group exige código de unión y docente", () => {
    expect(at(doc, "components", "schemas", "Group", "required")).toEqual(
      expect.arrayContaining(["joinCode", "teacherId"])
    );
  });

  it("Project declara los estados de Fase 1", () => {
    expect(at(doc, "components", "schemas", "Project", "properties", "status", "enum")).toEqual([
      "DRAFT",
      "PUBLISHED",
      "ARCHIVED"
    ]);
  });

  it("declara page y limit en las listas paginadas", () => {
    const operations = [
      at(doc, "paths", "/groups", "get"),
      at(doc, "paths", "/projects", "get"),
      at(doc, "paths", "/projects/{id}/topics", "get")
    ] as Array<{ parameters?: Array<{ $ref?: string }> }>;

    for (const op of operations) {
      const refs = (op.parameters ?? []).map((parameter) => parameter.$ref);
      expect(refs).toContain("#/components/parameters/Page");
      expect(refs).toContain("#/components/parameters/Limit");
    }
  });

  it("las listas paginadas requieren data y meta", () => {
    for (const name of ["GroupList", "ProjectList", "TopicList"]) {
      expect(at(doc, "components", "schemas", name, "required")).toEqual(
        expect.arrayContaining(["data", "meta"])
      );
    }
  });
});
