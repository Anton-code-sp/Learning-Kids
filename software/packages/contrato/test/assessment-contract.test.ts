import { describe, expect, it } from "vitest";
import { at, loadContract } from "./contract-doc";

const doc = loadContract();

describe("contrato de contenido y evaluación", () => {
  it("la pregunta pública no expone la respuesta correcta", () => {
    expect(at(doc, "components", "schemas", "Question", "properties")).not.toHaveProperty(
      "correctAnswer"
    );
  });

  it("la pregunta del docente sí expone la respuesta correcta", () => {
    expect(at(doc, "components", "schemas", "QuestionWithAnswer", "properties")).toHaveProperty(
      "correctAnswer"
    );
  });

  it("el recurso público no expone texto extraído ni ruta de archivo", () => {
    expect(at(doc, "components", "schemas", "Resource", "properties")).not.toHaveProperty(
      "extractedText"
    );
    expect(at(doc, "components", "schemas", "Resource", "properties")).not.toHaveProperty(
      "filePath"
    );
  });

  it("declara la clave de respuestas y la descarga de PDF", () => {
    expect(at(doc, "paths", "/activities/{id}/answer-key")).toBeDefined();
    expect(at(doc, "paths", "/resources/{id}/file")).toBeDefined();
  });
});
