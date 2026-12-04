import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export type SpinnerProps = HTMLAttributes<HTMLSpanElement>;

export function Spinner({ className, ...rest }: SpinnerProps) {
  return (
    <span
      role="status"
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent",
        className,
      )}
      {...rest}
    >
      <span className="sr-only">Cargando</span>
    </span>
  );
}
