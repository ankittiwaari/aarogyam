import type { Ref, TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  ref?: Ref<HTMLTextAreaElement>;
};

export function Textarea({ className, rows = 3, ref, ...rest }: TextareaProps) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        "w-full bg-[var(--color-surface)] text-[var(--color-text)]",
        "text-[length:var(--font-size-body)] leading-[var(--lh-normal)]",
        "border border-[var(--color-border-strong)] rounded-[var(--radius-md)] px-3 py-2",
        "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
        "placeholder:text-[var(--color-text-muted)] resize-y",
        "focus:outline-none focus:border-[var(--color-primary)] focus:shadow-[var(--focus-ring)]",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[var(--color-surface-2)]",
        "aria-[invalid=true]:border-[var(--color-danger)]",
        className,
      )}
      {...rest}
    />
  );
}
