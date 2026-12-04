import { Alert, Badge, Button, Card, EmptyState, PageHeader, Spinner } from "@learning-kids/ui";
import { useGroups } from "../queries";

export function GroupsPage() {
  const { data, isLoading, isError, refetch } = useGroups();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Mis grupos" />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner className="h-8 w-8" />
        </div>
      ) : null}

      {isError ? (
        <div className="flex flex-col items-start gap-3">
          <Alert variant="danger">No pudimos cargar tus grupos.</Alert>
          <Button variant="secondary" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : null}

      {!isLoading && !isError && data && data.length === 0 ? (
        <EmptyState title="Aún no tienes grupos" />
      ) : null}

      {!isLoading && !isError && data && data.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.map((group) => (
            <li key={group._id}>
              <Card className="flex flex-col gap-2 p-4">
                <h2 className="text-lg font-semibold text-ink">{group.name}</h2>
                <p className="text-sm text-muted">Grado {group.grade}</p>
                <div>
                  <Badge variant="brand">Código {group.joinCode}</Badge>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
