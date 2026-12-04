import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@learning-kids/contrato";
import { Alert, Button, Field, Input } from "@learning-kids/ui";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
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
      navigate("/grupos", { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setError("root", { message: "Usuario o contraseña incorrectos." });
      } else {
        setError("root", { message: "No pudimos iniciar sesión. Intenta de nuevo." });
      }
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-surface p-6 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold text-ink">Iniciar sesión</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Field label="Usuario" htmlFor="username" error={errors.username?.message}>
            <Input autoComplete="username" {...register("username")} />
          </Field>
          <Field label="Contraseña" htmlFor="password" error={errors.password?.message}>
            <Input type="password" autoComplete="current-password" {...register("password")} />
          </Field>
          {errors.root ? <Alert variant="danger">{errors.root.message}</Alert> : null}
          <Button type="submit" loading={login.isPending}>
            Entrar
          </Button>
        </form>
      </div>
    </main>
  );
}
