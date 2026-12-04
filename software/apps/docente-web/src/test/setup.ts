import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach } from "vitest";
import { server } from "./server";

// Validado con openapi-fetch 0.17 y msw 2.x; revisar este setup si alguna
// de esas versiones cambia cómo captura fetch o normaliza rutas.
// En jsdom, fetch/Request de Node exigen URL absoluta, pero el cliente
// @learning-kids/contrato usa baseUrl "/api" (relativa). Resolvemos las URLs
// relativas contra location.origin (el mismo origen que usa MSW para normalizar
// las rutas de los handlers) para que openapi-fetch y MSW encajen.
const NativeRequest = globalThis.Request;
class ResolvingRequest extends NativeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    const resolved =
      typeof input === "string" && input.startsWith("/")
        ? new URL(input, location.origin).href
        : input;
    super(resolved, init);
  }
}
globalThis.Request = ResolvingRequest;

// Escuchamos ANTES de importar los archivos de test para que openapi-fetch
// capture el fetch ya intervenido por MSW (baseFetch = globalThis.fetch).
server.listen();

afterEach(() => {
  server.resetHandlers();
  cleanup();
});
afterAll(() => server.close());
