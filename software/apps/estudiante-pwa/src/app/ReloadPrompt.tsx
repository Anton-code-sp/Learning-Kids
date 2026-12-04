import { Button } from "@learning-kids/ui";
import { useRegisterSW } from "virtual:pwa-register/react";

export function ReloadPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) {
    return null;
  }

  return (
    <section
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-lg"
    >
      <p className="text-base font-semibold text-ink">Hay una versión nueva</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button size="lg" className="flex-1" onClick={() => void updateServiceWorker(true)}>
          Actualizar
        </Button>
        <Button
          variant="secondary"
          size="lg"
          className="flex-1"
          onClick={() => setNeedRefresh(false)}
        >
          Después
        </Button>
      </div>
    </section>
  );
}
