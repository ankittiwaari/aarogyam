import { ChevronDown } from "lucide-react";
import type { Ref, SelectHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  ref?: Ref<HTMLSelectElement>;
};

// Native <select> styled to match Input. Keyboard, screen-reader and mobile
// behaviour come free from the browser. Swap to Radix Select when we need
// search-within-options or rich item rendering.
export function Select({ className, children, ref, ...rest }: SelectProps) {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          "w-full h-[var(--control-h)] bg-[var(--color-surface)] text-[var(--color-text)]",
          "text-[length:var(--font-size-body)] leading-[var(--lh-normal)]",
          "border border-[var(--color-border-strong)] rounded-[var(--radius-md)]",
          "pl-3 pr-9 appearance-none",
          "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
          "focus:outline-none focus:border-[var(--color-primary)] focus:shadow-[var(--focus-ring)]",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[var(--color-surface-2)]",
          "aria-[invalid=true]:border-[var(--color-danger)] aria-[invalid=true]:focus:border-[var(--color-danger)]",
          "aria-[invalid=true]:focus:shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-danger)]",
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-[var(--icon)] h-[var(--icon)] text-[var(--color-text-muted)]"
      />
    </div>
  );
}
