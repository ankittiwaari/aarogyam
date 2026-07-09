import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type EmptyStateProps = {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
};

// Explains why a region is empty and offers the next action (§9). Distinct from
// loading (skeleton) and from a no-search-match message, which callers word
// differently.
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center gap-2 py-8 px-4",
        className,
      )}
    >
      {icon && (
        <div className="text-[var(--color-text-muted)]" aria-hidden>
          {icon}
        </div>
      )}
      <p className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]">
        {title}
      </p>
      {description && (
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] max-w-[40ch]">
          {description}
        </p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
