import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../test/server";
import { renderApp } from "../../test/renderApp";

const student = {
  _id: "u-alumno-6a",
  name: "Alumno de 6.º A",
  username: "alumno.6a",
  role: "STUDENT",
  active: true,
};

describe("LoginPage", () => {
  it("entra con credenciales válidas y muestra Tus proyectos", async () => {
    server.use(
      http.post("/api/auth/login", () => HttpResponse.json({ data: { user: student } })),
      http.get("/api/projects", () =>
        HttpResponse.json({ data: [], meta: { page: 1, limit: 20, total: 0 } }),
      ),
    );

    const user = userEvent.setup();
    renderApp("/login");

    await user.type(screen.getByLabelText("Usuario"), "alumno.6a");
    await user.type(screen.getByLabelText("Contraseña"), "Demo1234!");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("heading", { name: "Tus proyectos" })).toBeInTheDocument();
  });

  it("muestra el error cuando las credenciales fallan", async () => {
    server.use(
      http.post("/api/auth/login", () =>
        HttpResponse.json(
          { message: "Credenciales incorrectas", code: "INVALID_CREDENTIALS" },
          { status: 401 },
        ),
      ),
    );

    const user = userEvent.setup();
    renderApp("/login");

    await user.type(screen.getByLabelText("Usuario"), "alumno.6a");
    await user.type(screen.getByLabelText("Contraseña"), "mala");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Usuario o contraseña incorrectos.");
  });
});
