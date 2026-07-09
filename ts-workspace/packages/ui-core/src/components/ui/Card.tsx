import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean;
  ref?: Ref<HTMLDivElement>;
};

export function Card({
  className,
  interactive,
  ref,
  ...rest
}: CardProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "bg-[var(--color-surface)] border border-[var(--color-border)]",
        "rounded-[var(--radius-lg)] shadow-[var(--shadow-sm)]",
        interactive &&
          "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] cursor-pointer",
        className,
      )}
      {...rest}
    />
  );
}
