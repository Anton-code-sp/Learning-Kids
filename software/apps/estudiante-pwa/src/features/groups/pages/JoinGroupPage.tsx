import { zodResolver } from "@hookform/resolvers/zod";
import { ApiError } from "@learning-kids/contrato";
import { Alert, Button, Field, Input, PageHeader } from "@learning-kids/ui";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { z } from "zod";
import { useJoinGroup } from "../queries";

const joinSchema = z.object({
  code: z.string().trim().min(1, "Escribe el código"),
});

type JoinInput = z.infer<typeof joinSchema>;

export function JoinGroupPage() {
  const joinGroup = useJoinGroup();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<JoinInput>({
    resolver: zodResolver(joinSchema),
  });

  async function onSubmit(values: JoinInput) {
    try {
      await joinGroup.mutateAsync({ code: values.code.trim() });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setError("root", {
          message: "No encontramos ese código. Revísalo con tu profesor.",
        });
      } else if (error instanceof ApiError && error.status === 409) {
        setError("root", { message: "Ya estás en este grupo." });
      } else {
        setError("root", {
          message: "No pudimos unirte al grupo. Intenta de nuevo.",
        });
      }
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Unirme a un grupo" />
      <p className="text-base text-muted">Pide el código a tu profesor.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field label="Código del grupo" htmlFor="code" error={errors.code?.message}>
          <Input className="min-h-11 text-base" autoComplete="off" {...register("code")} />
        </Field>
        {errors.root ? <Alert variant="danger">{errors.root.message}</Alert> : null}
        <Button type="submit" size="lg" loading={joinGroup.isPending}>
          Unirme
        </Button>
      </form>
      <Link
        to="/proyectos"
        className="inline-flex min-h-11 items-center text-base font-medium text-brand-600 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        Volver a mis proyectos
      </Link>
    </div>
  );
}
