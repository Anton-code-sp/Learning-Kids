import { describe, expect, it } from "vitest";
import { at, loadContract } from "./contract-doc";

const doc = loadContract();

describe("contrato de autenticación", () => {
  it("usa una cookie llamada lk_session", () => {
    expect(at(doc, "components", "securitySchemes", "cookieAuth")).toMatchObject({
      type: "apiKey",
      in: "cookie",
      name: "lk_session"
    });
  });

  it("expone login, logout y me", () => {
    expect(at(doc, "paths", "/auth/login", "post")).toBeDefined();
    expect(at(doc, "paths", "/auth/logout", "post")).toBeDefined();
    expect(at(doc, "paths", "/auth/me", "get")).toBeDefined();
  });

  it("no devuelve el token en el cuerpo", () => {
    expect(at(doc, "components", "schemas", "AuthSession", "properties")).not.toHaveProperty(
      "token"
    );
  });
});
