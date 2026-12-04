import { describe, expect, it } from "vitest";
import { at, loadContract } from "./contract-doc";

const doc = loadContract();

describe("contrato de chat, mensajería y robot", () => {
  it("declara conversaciones e hilos", () => {
    for (const path of ["/conversations", "/conversations/{id}", "/threads", "/threads/{id}/messages"]) {
      expect(at(doc, "paths", path), path).toBeDefined();
    }
  });

  it("Message no expone telemetría interna", () => {
    expect(at(doc, "components", "schemas", "Message", "properties")).not.toHaveProperty("tokensIn");
    expect(at(doc, "components", "schemas", "Message", "properties")).not.toHaveProperty("model");
  });

  it("el robot usa token de dispositivo", () => {
    expect(at(doc, "paths", "/robot/ask", "post", "security")).toEqual([{ deviceToken: [] }]);
  });

  it("un mensaje vacío no es válido", () => {
    expect(
      at(doc, "components", "schemas", "SendMessageRequest", "properties", "content", "minLength")
    ).toBe(1);
  });

  it("contingency es booleano en Message y RobotAskResponse", () => {
    expect(
      at(doc, "components", "schemas", "Message", "properties", "contingency", "type")
    ).toBe("boolean");
    expect(
      at(doc, "components", "schemas", "RobotAskResponse", "properties", "contingency", "type")
    ).toBe("boolean");
  });

  it("el rol del mensaje es STUDENT o AI", () => {
    expect(at(doc, "components", "schemas", "Message", "properties", "role", "enum")).toEqual([
      "STUDENT",
      "AI"
    ]);
  });

  it("los inputs no aceptan identidades de actor", () => {
    expect(
      at(doc, "components", "schemas", "ConversationInput", "properties")
    ).not.toHaveProperty("studentId");
    expect(at(doc, "components", "schemas", "ThreadInput", "properties")).not.toHaveProperty(
      "studentId"
    );
    expect(at(doc, "components", "schemas", "ThreadInput", "properties")).not.toHaveProperty(
      "teacherId"
    );
  });
});
