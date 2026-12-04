import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { AppProviders } from "../app/providers";
import { AppRoutes } from "../app/router";
import { SessionExpiryListener } from "../app/SessionExpiryListener";

export function renderApp(path: string) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[path]}>
        <SessionExpiryListener />
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}
