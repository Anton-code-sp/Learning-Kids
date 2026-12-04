import { Spinner } from "@learning-kids/ui";
import { Navigate, Outlet } from "react-router";
import { useSession } from "../../features/auth/queries";

export function RequireAuth() {
  const { data, isLoading, isError } = useSession();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (isError || !data) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
