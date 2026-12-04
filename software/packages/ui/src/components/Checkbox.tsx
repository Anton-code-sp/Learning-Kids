import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, id, className, ...rest },
  ref,
) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-ink">
      <input
        ref={ref}
        id={id}
        type="checkbox"
        className={cn(
          "h-4 w-4 rounded border-border text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600",
          className,
        )}
        {...rest}
      />
      {label ? <span>{label}</span> : null}
    </label>
  );
});
