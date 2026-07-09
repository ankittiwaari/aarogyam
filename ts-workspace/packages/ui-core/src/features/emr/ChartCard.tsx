import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type ChartCardProps = {
  title: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
};

// Titled surface card for the read-first chart sections. Header carries an icon +
// title and at most one contextual action; body holds key-values or a sub-list.
export function ChartCard({
  title,
  icon,
  action,
  children,
  className,
  bodyClassName,
}: ChartCardProps) {
  return (
    <section
      className={cn(
        "bg-[var(--color-surface)] border border-[var(--color-border)]",
        "rounded-[var(--radius-lg)] shadow-[var(--shadow-sm)] flex flex-col",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--color-border)]">
        <h2 className="flex items-center gap-2 text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {icon}
          {title}
        </h2>
        {action}
      </header>
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

// Label / value pair for definition-list style facts (label muted, value strong).
export function DefItem({
  label,
  children,
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <dt className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
        {label}
      </dt>
      <dd className="text-[length:var(--font-size-sm)] text-[var(--color-text)]">
        {children}
      </dd>
    </div>
  );
}
