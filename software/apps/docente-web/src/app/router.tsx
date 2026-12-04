import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { GroupsPage } from "../features/groups/pages/GroupsPage";
import { SessionExpiryListener } from "./SessionExpiryListener";
import { RequireAuth } from "./guards/RequireAuth";
import { AppLayout } from "./layout/AppLayout";

function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold text-ink">No encontramos esta página</h1>
      <Link to="/grupos" className="text-brand-600 underline">
        Volver a mis grupos
      </Link>
    </main>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route path="/grupos" element={<GroupsPage />} />
          <Route path="/" element={<Navigate to="/grupos" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <SessionExpiryListener />
      <AppRoutes />
    </BrowserRouter>
  );
}
