import { useId, type Ref } from "react";
import { cn } from "../../lib/cn";

export type RadioOption<V extends string = string> = {
  value: V;
  label: string;
};

type RadioGroupProps<V extends string = string> = {
  name: string;
  value: V | undefined;
  onChange: (next: V) => void;
  onBlur?: () => void;
  options: ReadonlyArray<RadioOption<V>>;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

// Horizontal segmented radio group with ≥tap-min hit area per §10. Renders real
// <input type="radio"> so keyboard arrow-navigation comes from the browser.
export function RadioGroup<V extends string = string>({
  name,
  value,
  onChange,
  onBlur,
  options,
  invalid,
  describedBy,
  className,
  ref,
}: RadioGroupProps<V>) {
  const groupId = useId();

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className={cn("flex flex-wrap gap-2", className)}
    >
      {options.map((opt) => {
        const id = `${groupId}-${opt.value}`;
        const checked = value === opt.value;
        return (
          <label
            key={opt.value}
            htmlFor={id}
            className={cn(
              "inline-flex items-center gap-2 px-3 rounded-[var(--radius-md)]",
              "min-h-[var(--tap-min)] border cursor-pointer",
              "text-[length:var(--font-size-sm)]",
              "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
              "has-[:focus-visible]:shadow-[var(--focus-ring)]",
              checked
                ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-[var(--fw-medium)]"
                : "border-[var(--color-border-strong)] text-[var(--color-text)] hover:bg-[var(--color-surface-2)]",
              invalid && !checked && "border-[var(--color-danger)]",
            )}
          >
            <input
              id={id}
              type="radio"
              name={name}
              value={opt.value}
              checked={checked}
              onChange={() => onChange(opt.value)}
              onBlur={onBlur}
              className="sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                checked
                  ? "border-[var(--color-primary)]"
                  : "border-[var(--color-border-strong)]",
              )}
            >
              {checked && (
                <span className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
              )}
            </span>
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}
