import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const doc = parse(
  readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
) as any;

describe("contrato de contenido y evaluación", () => {
  it("la pregunta pública no expone la respuesta correcta", () => {
    expect(doc.components.schemas.Question.properties).not.toHaveProperty("correctAnswer");
  });

  it("la pregunta del docente sí expone la respuesta correcta", () => {
    expect(doc.components.schemas.QuestionWithAnswer.properties).toHaveProperty("correctAnswer");
  });

  it("el recurso público no expone texto extraído ni ruta de archivo", () => {
    expect(doc.components.schemas.Resource.properties).not.toHaveProperty("extractedText");
    expect(doc.components.schemas.Resource.properties).not.toHaveProperty("filePath");
  });

  it("declara la clave de respuestas y la descarga de PDF", () => {
    expect(doc.paths["/activities/{id}/answer-key"]).toBeDefined();
    expect(doc.paths["/resources/{id}/file"]).toBeDefined();
  });
});
