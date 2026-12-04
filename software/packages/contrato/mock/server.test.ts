import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./server";

describe("mock de autenticación y acceso", () => {
  it("un usuario de la demo sigue entrando con Demo1234!", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "alumno.6a", password: "Demo1234!" });

    expect(res.status).toBe(200);
  });

  it("un alumno registrado puede volver a entrar con su contraseña", async () => {
    const username = "alumno.nuevo";
    const password = "ClaveSegura9!";

    const register = await request(app)
      .post("/api/auth/register")
      .send({ name: "Alumno Nuevo", username, password });

    expect(register.status).toBe(201);
    expect(register.body.data.user).not.toHaveProperty("password");

    const cookie = register.headers["set-cookie"]![0]!.split(";")[0]!;
    const logout = await request(app).post("/api/auth/logout").set("Cookie", cookie);
    expect(logout.status).toBe(204);

    const login = await request(app)
      .post("/api/auth/login")
      .send({ username, password });

    expect(login.status).toBe(200);
    expect(login.body.data.user.username).toBe(username);
  });

  it("el login con una contraseña incorrecta devuelve 401", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "alumno.6a", password: "incorrecta" });

    expect(res.status).toBe(401);
  });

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
