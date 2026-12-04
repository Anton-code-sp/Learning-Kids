import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../test/server";
import { renderApp } from "../../test/renderApp";

describe("LoginPage", () => {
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

    await user.type(screen.getByLabelText("Usuario"), "ana.docente");
    await user.type(screen.getByLabelText("Contraseña"), "mala");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Usuario o contraseña incorrectos.");
  });
});
