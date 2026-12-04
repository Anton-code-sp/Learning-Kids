import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, children, ...rest }: CardProps) {
  return (
    <div
      className={cn("rounded-card border border-border bg-surface shadow-sm", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
