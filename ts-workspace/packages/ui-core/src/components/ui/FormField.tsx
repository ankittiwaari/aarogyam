import { useId, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Label } from "./Label";

export type FormFieldRenderProps = {
  id: string;
  invalid: boolean;
  describedBy: string | undefined;
};

type FormFieldProps = {
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: (props: FormFieldRenderProps) => ReactNode;
};

export function FormField({
  label,
  required,
  hint,
  error,
  className,
  children,
}: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const invalid = Boolean(error);
  const describedBy = [invalid ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {children({ id, invalid, describedBy })}
      {hint && !invalid && (
        <p
          id={hintId}
          className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]"
        >
          {hint}
        </p>
      )}
      <p
        id={errorId}
        role={invalid ? "alert" : undefined}
        aria-live="polite"
        className={cn(
          "text-[length:var(--font-size-xs)] text-[var(--color-danger)] min-h-[1em]",
          !invalid && "sr-only",
        )}
      >
        {error ?? ""}
      </p>
    </div>
  );
}
