import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@learning-kids/contrato";
import { Alert, Button, Field, Input } from "@learning-kids/ui";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { useLogin } from "../queries";
import { loginSchema, type LoginInput } from "../schemas";

export function LoginPage() {
  const navigate = useNavigate();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginInput) {
    try {
      await login.mutateAsync(values);
      navigate("/proyectos", { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setError("root", { message: "Usuario o contraseña incorrectos." });
      } else {
        setError("root", { message: "No pudimos iniciar sesión. Intenta de nuevo." });
      }
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-8">
      <div className="w-full max-w-md rounded-card border border-border bg-surface p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-ink">Iniciar sesión</h1>
        <p className="mb-6 text-base text-muted">Entra para ver tus proyectos.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Field label="Usuario" htmlFor="username" error={errors.username?.message}>
            <Input
              className="min-h-11 text-base"
              autoComplete="username"
              {...register("username")}
            />
          </Field>
          <Field label="Contraseña" htmlFor="password" error={errors.password?.message}>
            <Input
              className="min-h-11 text-base"
              type="password"
              autoComplete="current-password"
              {...register("password")}
            />
          </Field>
          {errors.root ? <Alert variant="danger">{errors.root.message}</Alert> : null}
          <Button type="submit" size="lg" loading={login.isPending}>
            Entrar
          </Button>
        </form>
        <p className="mt-6 text-center text-base text-muted">
          ¿No tienes cuenta?{" "}
          <Link
            to="/registro"
            className="inline-flex min-h-11 items-center font-medium text-brand-600 underline"
          >
            Regístrate
          </Link>
        </p>
      </div>
    </main>
  );
}
