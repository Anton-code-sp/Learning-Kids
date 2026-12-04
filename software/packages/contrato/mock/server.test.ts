import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./server";

describe("mock de autenticación y acceso", () => {
  it("el login pone una cookie HttpOnly", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "ana.docente", password: "Demo1234!" });

    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/lk_session=/);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/HttpOnly/);
  });

  it("sin cookie, /auth/me devuelve 401", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("el alumno de 6.º B no puede leer el proyecto de 6.º A", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({ username: "alumno.6b", password: "Demo1234!" });

    const res = await request(app)
      .get("/api/projects/proj-fotosintesis")
      .set("Cookie", login.headers["set-cookie"]![0]!.split(";")[0]!);

    expect(res.status).toBe(404);
  });

  it("el docente solo ve sus grupos", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({ username: "ana.docente", password: "Demo1234!" });

    const res = await request(app)
      .get("/api/groups")
      .set("Cookie", login.headers["set-cookie"]![0]!.split(";")[0]!);

    expect(res.status).toBe(200);
    expect(res.body.data.map((g: { name: string }) => g.name)).toEqual(["6.º A", "6.º B"]);
  });
});
