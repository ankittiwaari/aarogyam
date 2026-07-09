import { useId, type ReactNode } from "react";
import { cn } from "../../lib/cn";

type FormSectionProps = {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
};

// Titled group of fields rendered as a self-contained card so long forms have
// strong visual chunking. Pair with grid utilities in `children` to control row
// composition (e.g., col-span-* per field).
export function FormSection({
  title,
  description,
  children,
  className,
}: FormSectionProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "bg-[var(--color-surface)] border border-[var(--color-border)]",
        "rounded-[var(--radius-lg)] shadow-[var(--shadow-sm)]",
        "flex flex-col",
        className,
      )}
    >
      <header className="flex flex-col gap-0.5 px-[var(--space-section)] pt-[var(--space-section)] pb-[var(--space-field)] border-b border-[var(--color-border)]">
        <h2
          id={headingId}
          className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]"
        >
          {title}
        </h2>
        {description && (
          <p className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
            {description}
          </p>
        )}
      </header>
      <div className="p-[var(--space-section)] grid grid-cols-1 sm:grid-cols-12 gap-x-4 gap-y-[var(--space-field)]">
        {children}
      </div>
    </section>
  );
}
