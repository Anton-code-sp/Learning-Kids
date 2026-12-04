import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../test/server";
import { renderApp } from "../../test/renderApp";

describe("RequireAuth", () => {
  it("redirige al login cuando no hay sesión", async () => {
    server.use(
      http.get("/api/auth/me", () =>
        HttpResponse.json({ message: "Sin sesión", code: "UNAUTHORIZED" }, { status: 401 }),
      ),
    );

    renderApp("/grupos");

    expect(await screen.findByRole("button", { name: "Entrar" })).toBeInTheDocument();
  });

  it("muestra un reintento y no redirige cuando /auth/me falla con 500", async () => {
    server.use(
      http.get("/api/auth/me", () =>
        HttpResponse.json({ message: "Fallo interno", code: "INTERNAL_ERROR" }, { status: 500 }),
      ),
    );

    renderApp("/grupos");

    expect(
      await screen.findByRole("heading", { name: "No pudimos comprobar tu sesión." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Entrar" })).not.toBeInTheDocument();
  });
});
