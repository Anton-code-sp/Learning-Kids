import { Alert } from "@learning-kids/ui";
import { useOnlineStatus } from "./useOnlineStatus";

export function OfflineBanner({ online }: { online?: boolean }) {
  const status = useOnlineStatus();
  const isOnline = online ?? status;

  if (isOnline) {
    return null;
  }

  return (
    <div className="bg-surface">
      <div className="mx-auto w-full max-w-md px-4 pt-3">
        <Alert variant="warning">Sin conexión. Revisa tu internet.</Alert>
      </div>
    </div>
  );
}
