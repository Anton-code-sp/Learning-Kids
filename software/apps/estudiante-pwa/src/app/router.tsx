import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from "react-router";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { RegisterPage } from "../features/auth/pages/RegisterPage";
import { JoinGroupPage } from "../features/groups/pages/JoinGroupPage";
import { ProjectsPage } from "../features/projects/pages/ProjectsPage";
import { OfflineBanner } from "../shared/OfflineBanner";
import { RequireAuth } from "./guards/RequireAuth";
import { AppLayout } from "./layout/AppLayout";
import { SessionExpiryListener } from "./SessionExpiryListener";

function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold text-ink">No encontramos esta página</h1>
      <Link to="/proyectos" className="inline-flex min-h-11 items-center text-brand-600 underline">
        Volver a mis proyectos
      </Link>
    </main>
  );
}

function RootLayout() {
  return (
    <>
      <OfflineBanner />
      <Outlet />
    </>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="/proyectos" element={<ProjectsPage />} />
            <Route path="/unirse" element={<JoinGroupPage />} />
            <Route path="/" element={<Navigate to="/proyectos" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SessionExpiryListener />
      <AppRoutes />
    </BrowserRouter>
  );
}
