import { screen } from "@testing-library/react";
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

function sessionHandler() {
  return http.get("/api/auth/me", () => HttpResponse.json({ data: student }));
}

describe("ProjectsPage", () => {
  it("muestra los proyectos del alumno", async () => {
    server.use(
      sessionHandler(),
      http.get("/api/projects", () =>
        HttpResponse.json({
          data: [
            {
              _id: "proj-fotosintesis",
              name: "Fotosíntesis",
              description: "Proyecto sobre la fotosíntesis para 6.º A",
              grade: "6",
              educationalFieldId: "ef-ciencias",
              teacherId: "u-ana-docente",
              status: "PUBLISHED",
              createdAt: "2026-01-15T08:00:00.000Z",
              updatedAt: "2026-01-15T08:00:00.000Z",
            },
          ],
          meta: { page: 1, limit: 20, total: 1 },
        }),
      ),
    );

    renderApp("/proyectos");

    expect(await screen.findByText("Fotosíntesis")).toBeInTheDocument();
    expect(screen.getByText("Proyecto sobre la fotosíntesis para 6.º A")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tus proyectos" })).toBeInTheDocument();
  });

  it("muestra el estado vacío cuando no hay proyectos", async () => {
    server.use(
      sessionHandler(),
      http.get("/api/projects", () =>
        HttpResponse.json({ data: [], meta: { page: 1, limit: 20, total: 0 } }),
      ),
    );

    renderApp("/proyectos");

    expect(await screen.findByText("Aún no tienes proyectos")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Unirme a un grupo" })).toHaveAttribute(
      "href",
      "/unirse",
    );
  });
});
