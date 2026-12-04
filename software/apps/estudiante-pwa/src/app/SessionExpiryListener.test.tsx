import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { SessionExpiryListener } from "./SessionExpiryListener";

function renderListener(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/proyectos"]}>
        <SessionExpiryListener />
        <Routes>
          <Route path="/proyectos" element={<p>Contenido protegido</p>} />
          <Route path="/login" element={<p>Iniciar sesión</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("SessionExpiryListener", () => {
  it("limpia la caché y vuelve al login al expirar la sesión", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["session"], { _id: "u-alumno-6a" });

    renderListener(queryClient);

    act(() => {
      window.dispatchEvent(new Event("lk:session-expired"));
    });

    expect(await screen.findByText("Iniciar sesión")).toBeInTheDocument();
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
  });
});
