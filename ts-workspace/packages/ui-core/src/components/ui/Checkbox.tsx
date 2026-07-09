import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

// Native checkbox with a ≥tap-min clickable label area (§10). The box itself is
// small but the whole label row is the hit target.
export function Checkbox({ label, className, ref, ...rest }: CheckboxProps) {
  const box = (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        "shrink-0 w-4 h-4 rounded-[var(--radius-sm)] accent-[var(--color-primary)]",
        "border border-[var(--color-border-strong)] cursor-pointer",
        "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
        className,
      )}
      {...rest}
    />
  );

  if (!label) return box;

  return (
    <label
      className={cn(
        "flex items-center gap-2 min-h-[var(--tap-min)] cursor-pointer select-none",
        "text-[length:var(--font-size-sm)] text-[var(--color-text)]",
        rest.checked && "text-[var(--color-text-muted)] line-through",
      )}
    >
      {box}
      <span>{label}</span>
    </label>
  );
}
