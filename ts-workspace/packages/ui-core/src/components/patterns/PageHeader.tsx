import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type PageHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  breadcrumb?: ReactNode;
  // At most one primary action (right side). Secondary actions can be siblings inside.
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({
  title,
  subtitle,
  breadcrumb,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-1 pb-4 mb-[var(--space-section)] border-b border-[var(--color-border)]",
        className,
      )}
    >
      {breadcrumb && (
        <nav
          aria-label="Breadcrumb"
          className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]"
        >
          {breadcrumb}
        </nav>
      )}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div className="flex flex-col gap-1 min-w-0">
          <h1 className="text-2xl font-[var(--fw-semibold)] text-[var(--color-text)] leading-[var(--lh-tight)] truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
              {subtitle}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2 shrink-0">{actions}</div>
        )}
      </div>
    </header>
  );
}
