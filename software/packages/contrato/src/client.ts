import createClient from "openapi-fetch";
import type { components, paths } from "./schema";

export type ApiResult<T> = {
  data?: T;
  error?: components["schemas"]["Error"];
  response: Response;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const api = createClient<paths>({
  baseUrl: "/api",
  credentials: "include"
});

api.use({
  onResponse({ request, response }) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !request.url.includes("/auth/login") &&
      !request.url.includes("/auth/register")
    ) {
      window.dispatchEvent(new Event("lk:session-expired"));
    }
  }
});

export async function unwrap<T>(result: ApiResult<T>): Promise<T> {
  const { data, error, response } = result;

  if (error) {
    throw new ApiError(response.status, error.code, error.message, error.details);
  }

  if (!response.ok) {
    throw new ApiError(response.status, "HTTP_ERROR", "No pudimos completar la solicitud.");
  }

  return data as T;
}
