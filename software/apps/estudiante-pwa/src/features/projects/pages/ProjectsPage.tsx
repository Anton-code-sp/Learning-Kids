import { Alert, Button, Card, EmptyState, PageHeader, Spinner } from "@learning-kids/ui";
import { useProjects } from "../queries";

export function ProjectsPage() {
  const { data, isLoading, isError, refetch } = useProjects();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Tus proyectos" />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner className="h-8 w-8" />
        </div>
      ) : null}

      {isError ? (
        <div className="flex flex-col items-start gap-3">
          <Alert variant="danger">No pudimos cargar tus proyectos.</Alert>
          <Button variant="secondary" size="lg" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : null}

      {!isLoading && !isError && data && data.length === 0 ? (
        <EmptyState title="Aún no tienes proyectos" />
      ) : null}

      {!isLoading && !isError && data && data.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {data.map((project) => (
            <li key={project._id}>
              <Card className="flex flex-col gap-2 p-5">
                <h2 className="text-lg font-semibold text-ink">{project.name}</h2>
                {project.description ? (
                  <p className="text-base text-muted">{project.description}</p>
                ) : null}
              </Card>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
