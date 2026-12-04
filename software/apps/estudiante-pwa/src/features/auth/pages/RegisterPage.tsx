import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@learning-kids/contrato";
import { Alert, Button, Field, Input } from "@learning-kids/ui";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { useRegister } from "../queries";
import { registerSchema, type RegisterInput } from "../schemas";

export function RegisterPage() {
  const navigate = useNavigate();
  const registerStudent = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(values: RegisterInput) {
    try {
      await registerStudent.mutateAsync(values);
      navigate("/proyectos", { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setError("root", { message: "Ese usuario ya existe. Prueba con otro." });
      } else {
        setError("root", { message: "No pudimos crear tu cuenta. Intenta de nuevo." });
      }
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-8">
      <div className="w-full max-w-md rounded-card border border-border bg-surface p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-ink">Crear cuenta</h1>
        <p className="mb-6 text-base text-muted">Solo necesitas tres datos.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Field label="Nombre" htmlFor="name" error={errors.name?.message}>
            <Input className="min-h-11 text-base" autoComplete="name" {...register("name")} />
          </Field>
          <Field label="Usuario" htmlFor="username" error={errors.username?.message}>
            <Input
              className="min-h-11 text-base"
              autoComplete="username"
              {...register("username")}
            />
          </Field>
          <Field
            label="Contraseña"
            htmlFor="password"
            error={errors.password?.message}
            hint="Usa al menos 8 caracteres."
          >
            <Input
              className="min-h-11 text-base"
              type="password"
              autoComplete="new-password"
              {...register("password")}
            />
          </Field>
          {errors.root ? <Alert variant="danger">{errors.root.message}</Alert> : null}
          <Button type="submit" size="lg" loading={registerStudent.isPending}>
            Crear cuenta
          </Button>
        </form>
        <p className="mt-6 text-center text-base text-muted">
          ¿Ya tienes cuenta?{" "}
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center font-medium text-brand-600 underline"
          >
            Entra
          </Link>
        </p>
      </div>
    </main>
  );
}
