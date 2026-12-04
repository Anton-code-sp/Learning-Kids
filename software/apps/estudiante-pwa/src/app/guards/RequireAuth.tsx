import { ApiError } from "@learning-kids/contrato";
import { Button, Spinner } from "@learning-kids/ui";
import { Navigate, Outlet } from "react-router";
import { useSession } from "../../features/auth/queries";

function SessionCheckError({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-semibold text-ink">No pudimos comprobar tu sesión.</h1>
      <p className="text-sm text-muted">Revisa tu conexión e inténtalo de nuevo.</p>
      <Button size="lg" onClick={onRetry}>
        Reintentar
      </Button>
    </main>
  );
}

export function RequireAuth() {
  const { data, isLoading, isError, error, refetch } = useSession();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (isError) {
    if (error instanceof ApiError && error.status === 401) {
      return <Navigate to="/login" replace />;
    }
    return <SessionCheckError onRetry={() => void refetch()} />;
  }

  if (!data) {
    return <SessionCheckError onRetry={() => void refetch()} />;
  }

  return <Outlet />;
}
