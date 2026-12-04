import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../../test/server";
import { renderApp } from "../../test/renderApp";

describe("GroupsPage", () => {
  it("muestra los grupos del docente", async () => {
    server.use(
      http.get("/api/auth/me", () =>
        HttpResponse.json({
          data: {
            _id: "u1",
            name: "Ana",
            username: "ana.docente",
            role: "TEACHER",
            active: true,
          },
        }),
      ),
      http.get("/api/groups", () =>
        HttpResponse.json({
          data: [
            {
              _id: "g1",
              name: "6.º A",
              grade: "6",
              schoolYear: "2026-2027",
              joinCode: "6A-2026",
              teacherId: "u1",
              active: true,
            },
            {
              _id: "g2",
              name: "6.º B",
              grade: "6",
              schoolYear: "2026-2027",
              joinCode: "6B-2026",
              teacherId: "u1",
              active: true,
            },
          ],
          meta: { page: 1, limit: 20, total: 2 },
        }),
      ),
    );

    renderApp("/grupos");
    expect(await screen.findByText("6.º A")).toBeInTheDocument();
    expect(screen.getByText("6.º B")).toBeInTheDocument();
  });
});
