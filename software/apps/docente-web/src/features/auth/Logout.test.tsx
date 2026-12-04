import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { AppRoutes } from "../../app/router";
import { server } from "../../test/server";

const teacher = {
  _id: "u-ana-docente",
  name: "Ana Docente",
  username: "ana.docente",
  role: "TEACHER",
  active: true,
};

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
}

function sessionHandlers() {
  return [
    http.get("/api/auth/me", () => HttpResponse.json({ data: teacher })),
    http.get("/api/groups", () =>
      HttpResponse.json({
        data: [
          {
            _id: "g-6a",
            name: "6.º A",
            grade: "6",
            schoolYear: "2026",
            joinCode: "6A-2026",
            teacherId: teacher._id,
            active: true,
          },
        ],
        meta: { page: 1, limit: 20, total: 1 },
      }),
    ),
  ];
}

function renderProtectedApp(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/grupos"]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("Salir", () => {
  it("no limpia la sesión ni navega si el servidor falla", async () => {
    const queryClient = createQueryClient();
    server.use(
      ...sessionHandlers(),
      http.post("/api/auth/logout", () =>
        HttpResponse.json({ message: "Fallo interno", code: "INTERNAL_ERROR" }, { status: 500 }),
      ),
    );

    const user = userEvent.setup();
    renderProtectedApp(queryClient);
    expect(await screen.findByText("6.º A")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Salir" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No pudimos cerrar sesión. Revisa tu conexión.",
    );
    expect(queryClient.getQueryData(["session"])).toEqual(teacher);
    expect(screen.getByText("6.º A")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Entrar" })).not.toBeInTheDocument();
  });

  it("limpia la sesión y vuelve al login cuando el servidor confirma", async () => {
    const queryClient = createQueryClient();
    server.use(
      ...sessionHandlers(),
      http.post("/api/auth/logout", () => new HttpResponse(null, { status: 204 })),
    );

    const user = userEvent.setup();
    renderProtectedApp(queryClient);
    expect(await screen.findByText("6.º A")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Salir" }));

    expect(await screen.findByRole("button", { name: "Entrar" })).toBeInTheDocument();
    expect(queryClient.getQueryData(["session"])).toBeUndefined();
  });

  it("trata un 401 como sesión ya cerrada", async () => {
    const queryClient = createQueryClient();
    server.use(
      ...sessionHandlers(),
      http.post("/api/auth/logout", () =>
        HttpResponse.json({ message: "Sin sesión", code: "UNAUTHORIZED" }, { status: 401 }),
      ),
    );

    const user = userEvent.setup();
    renderProtectedApp(queryClient);
    expect(await screen.findByText("6.º A")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Salir" }));

    expect(await screen.findByRole("button", { name: "Entrar" })).toBeInTheDocument();
    expect(queryClient.getQueryData(["session"])).toBeUndefined();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
