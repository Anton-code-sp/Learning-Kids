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

const group = {
  _id: "g-6a",
  name: "6.º A",
  grade: "6",
  schoolYear: "2026",
  joinCode: "6A-2026",
  teacherId: "u-ana-docente",
  active: true,
  createdAt: "2026-01-15T08:00:00.000Z",
  updatedAt: "2026-01-15T08:00:00.000Z",
};

function sessionHandler() {
  return http.get("/api/auth/me", () => HttpResponse.json({ data: student }));
}

function projectsHandler() {
  return http.get("/api/projects", () =>
    HttpResponse.json({ data: [], meta: { page: 1, limit: 20, total: 0 } }),
  );
}

describe("JoinGroupPage", () => {
  it("se une con un código válido y va a Tus proyectos", async () => {
    let body: unknown;

    server.use(
      sessionHandler(),
      projectsHandler(),
      http.post("/api/groups/join", async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ data: group });
      }),
    );

    const user = userEvent.setup();
    renderApp("/unirse");

    await user.type(await screen.findByLabelText("Código del grupo"), "6A-2026");
    await user.click(screen.getByRole("button", { name: "Unirme" }));

    expect(await screen.findByRole("heading", { name: "Tus proyectos" })).toBeInTheDocument();
    expect(body).toEqual({ code: "6A-2026" });
  });

  it("avisa cuando el código no existe", async () => {
    server.use(
      sessionHandler(),
      http.post("/api/groups/join", () =>
        HttpResponse.json({ message: "Código inválido", code: "NOT_FOUND" }, { status: 404 }),
      ),
    );

    const user = userEvent.setup();
    renderApp("/unirse");

    await user.type(await screen.findByLabelText("Código del grupo"), "NO-EXISTE");
    await user.click(screen.getByRole("button", { name: "Unirme" }));

    expect(
      await screen.findByText("No encontramos ese código. Revísalo con tu profesor."),
    ).toBeInTheDocument();
  });
});
