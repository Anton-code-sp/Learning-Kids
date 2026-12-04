import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const doc = parse(
  readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
) as any;

describe("contrato de chat, mensajería y robot", () => {
  it("declara conversaciones e hilos", () => {
    for (const path of ["/conversations", "/conversations/{id}", "/threads", "/threads/{id}/messages"]) {
      expect(doc.paths[path], path).toBeDefined();
    }
  });

  it("Message no expone telemetría interna", () => {
    expect(doc.components.schemas.Message.properties).not.toHaveProperty("tokensIn");
    expect(doc.components.schemas.Message.properties).not.toHaveProperty("model");
  });

  it("el robot usa token de dispositivo", () => {
    expect(doc.paths["/robot/ask"].post.security).toEqual([{ deviceToken: [] }]);
  });

  it("un mensaje vacío no es válido", () => {
    expect(doc.components.schemas.SendMessageRequest.properties.content.minLength).toBe(1);
  });

  it("contingency es booleano en Message y RobotAskResponse", () => {
    expect(doc.components.schemas.Message.properties.contingency.type).toBe("boolean");
    expect(doc.components.schemas.RobotAskResponse.properties.contingency.type).toBe("boolean");
  });

  it("el rol del mensaje es STUDENT o AI", () => {
    expect(doc.components.schemas.Message.properties.role.enum).toEqual(["STUDENT", "AI"]);
  });

  it("los inputs no aceptan identidades de actor", () => {
    expect(doc.components.schemas.ConversationInput.properties).not.toHaveProperty("studentId");
    expect(doc.components.schemas.ThreadInput.properties).not.toHaveProperty("studentId");
    expect(doc.components.schemas.ThreadInput.properties).not.toHaveProperty("teacherId");
  });
});
