import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { AppRoutes } from "../../app/router";
import { server } from "../../test/server";

const student = {
  _id: "u-alumno-6a",
  name: "Alumno de 6.º A",
  username: "alumno.6a",
  role: "STUDENT",
  active: true,
};

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
}

function sessionHandlers() {
  return [
    http.get("/api/auth/me", () => HttpResponse.json({ data: student })),
    http.get("/api/projects", () =>
      HttpResponse.json({ data: [], meta: { page: 1, limit: 20, total: 0 } }),
    ),
  ];
}

function renderProtectedApp(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/proyectos"]}>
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
    expect(await screen.findByRole("heading", { name: "Tus proyectos" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Salir" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No pudimos cerrar sesión. Revisa tu conexión.",
    );
    expect(queryClient.getQueryData(["session"])).toEqual(student);
    expect(screen.getByRole("heading", { name: "Tus proyectos" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Entrar" })).not.toBeInTheDocument();
  });
});
