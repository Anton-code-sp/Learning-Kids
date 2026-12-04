import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  children: ReactNode;
}

const variantClasses: Record<AlertVariant, string> = {
  info: "border-brand-100 bg-brand-50 text-brand-600",
  success: "border-brand-100 bg-brand-50 text-success",
  warning: "border-brand-100 bg-brand-50 text-warning",
  danger: "border-brand-100 bg-brand-50 text-danger",
};

export function Alert({ variant = "info", children, className, ...rest }: AlertProps) {
  const role: "alert" | "status" = variant === "danger" ? "alert" : "status";
  return (
    <div
      role={role}
      className={cn("rounded-control border px-4 py-3 text-sm", variantClasses[variant], className)}
      {...rest}
    >
      {children}
    </div>
  );
}
