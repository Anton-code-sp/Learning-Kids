import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const doc = parse(
  readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
) as any;

describe("contrato de autenticación", () => {
  it("usa una cookie llamada lk_session", () => {
    expect(doc.components.securitySchemes.cookieAuth).toMatchObject({
      type: "apiKey",
      in: "cookie",
      name: "lk_session"
    });
  });

  it("expone login, logout y me", () => {
    expect(doc.paths["/auth/login"]?.post).toBeDefined();
    expect(doc.paths["/auth/logout"]?.post).toBeDefined();
    expect(doc.paths["/auth/me"]?.get).toBeDefined();
  });

  it("no devuelve el token en el cuerpo", () => {
    expect(doc.components.schemas.AuthSession.properties).not.toHaveProperty("token");
  });
});
