import { describe, expect, it } from "vitest";
import { ApiError, unwrap } from "./client";

describe("unwrap", () => {
  it("convierte el error del contrato en ApiError", async () => {
    const response = new Response(null, { status: 401 });
    await expect(
      unwrap({
        error: { message: "Credenciales incorrectas", code: "INVALID_CREDENTIALS" },
        response
      })
    ).rejects.toMatchObject({ status: 401, code: "INVALID_CREDENTIALS" });
  });

  it("devuelve los datos cuando la respuesta es correcta", async () => {
    const response = new Response(null, { status: 200 });
    await expect(unwrap({ data: { ok: true }, response })).resolves.toEqual({ ok: true });
  });
});
