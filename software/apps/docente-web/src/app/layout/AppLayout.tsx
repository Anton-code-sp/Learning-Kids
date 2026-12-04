import { ApiError } from "@learning-kids/contrato";
import { Alert, Button } from "@learning-kids/ui";
import { Outlet } from "react-router";
import { useLogout, useSession } from "../../features/auth/queries";

export function AppLayout() {
  const { data } = useSession();
  const logout = useLogout();
  const logoutFailed =
    logout.isError && !(logout.error instanceof ApiError && logout.error.status === 401);

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto w-full max-w-5xl px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ink">Learning Kids</span>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted">{data?.name}</span>
              <Button
                variant="secondary"
                size="sm"
                loading={logout.isPending}
                onClick={() => logout.mutate()}
              >
                Salir
              </Button>
            </div>
          </div>
          {logoutFailed ? (
            <Alert variant="danger" className="mt-3">
              No pudimos cerrar sesión. Revisa tu conexión.
            </Alert>
          ) : null}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
