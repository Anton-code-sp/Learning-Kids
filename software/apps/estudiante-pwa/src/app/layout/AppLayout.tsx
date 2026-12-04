import { Button } from "@learning-kids/ui";
import { Link, Outlet } from "react-router";
import { useLogout, useSession } from "../../features/auth/queries";

export function AppLayout() {
  const { data } = useSession();
  const logout = useLogout();

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3 px-4 py-3">
          <span className="font-semibold text-ink">Learning Kids</span>
          <div className="flex items-center gap-2">
            <span className="max-w-32 truncate text-sm text-muted">{data?.name}</span>
            <Button
              variant="secondary"
              size="lg"
              className="px-3"
              loading={logout.isPending}
              onClick={() => logout.mutate()}
            >
              Salir
            </Button>
          </div>
        </div>
      </header>
      <nav className="mx-auto w-full max-w-md px-4 pt-4">
        <Link
          to="/unirse"
          className="inline-flex min-h-11 items-center text-base font-medium text-brand-600 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
        >
          Tengo un código
        </Link>
      </nav>
      <main className="mx-auto w-full max-w-md px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
