import type { LabelHTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";

type LabelProps = LabelHTMLAttributes<HTMLLabelElement> & {
  required?: boolean;
  ref?: Ref<HTMLLabelElement>;
};

export function Label({
  className,
  required,
  children,
  ref,
  ...rest
}: LabelProps) {
  return (
    <label
      ref={ref}
      className={cn(
        "block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]",
        className,
      )}
      {...rest}
    >
      {children}
      {required && (
        <span aria-hidden className="ml-1 text-[var(--color-danger)]">
          *
        </span>
      )}
    </label>
  );
}
