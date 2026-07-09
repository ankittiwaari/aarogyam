import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  leadingIcon?: ReactNode;
  trailingSlot?: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

export function Input({
  className,
  leadingIcon,
  trailingSlot,
  type = "text",
  ref,
  ...rest
}: InputProps) {
  const isNumeric = type === "tel" || rest.inputMode === "numeric" || rest.inputMode === "decimal";

  const field = (
    <input
      ref={ref}
      type={type}
      className={cn(
        "w-full h-[var(--control-h)] bg-[var(--color-surface)] text-[var(--color-text)]",
        "text-[length:var(--font-size-body)] leading-[var(--lh-normal)]",
        "border border-[var(--color-border-strong)] rounded-[var(--radius-md)]",
        "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
        "placeholder:text-[var(--color-text-muted)]",
        "focus:outline-none focus:border-[var(--color-primary)] focus:shadow-[var(--focus-ring)]",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[var(--color-surface-2)]",
        "read-only:bg-[var(--color-surface-2)]",
        "aria-[invalid=true]:border-[var(--color-danger)] aria-[invalid=true]:focus:border-[var(--color-danger)]",
        "aria-[invalid=true]:focus:shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-danger)]",
        leadingIcon ? "pl-[calc(var(--control-h)*0.9)]" : "pl-3",
        trailingSlot ? "pr-[calc(var(--control-h)*0.9)]" : "pr-3",
        isNumeric && "tabular-nums",
        className,
      )}
      {...rest}
    />
  );

  if (!leadingIcon && !trailingSlot) return field;

  return (
    <div className="relative">
      {leadingIcon && (
        <span
          aria-hidden
          className="absolute inset-y-0 left-3 flex items-center text-[var(--color-text-muted)]"
        >
          {leadingIcon}
        </span>
      )}
      {field}
      {trailingSlot && (
        <span className="absolute inset-y-0 right-1 flex items-center">
          {trailingSlot}
        </span>
      )}
    </div>
  );
}
