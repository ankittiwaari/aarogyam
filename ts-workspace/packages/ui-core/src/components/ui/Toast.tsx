import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { ToastContext, type ToastInput, type ToastVariant } from "./useToast";

// Transient feedback after an action (CLAUDE.md §7, dialogs-and-overlays skill):
// success/info auto-dismiss; errors persist until dismissed. Top-right, stacked,
// announced via aria-live. Nothing critical should live *only* in a toast.

type ToastItem = ToastInput & { id: number };

const VARIANT: Record<ToastVariant, { fg: string; icon: LucideIcon }> = {
  success: { fg: "var(--color-success)", icon: CheckCircle2 },
  info: { fg: "var(--color-info)", icon: Info },
  error: { fg: "var(--color-danger)", icon: AlertTriangle },
};

const AUTO_DISMISS_MS = 5000;

let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  function showToast(toast: ToastInput) {
    setToasts((curr) => [...curr, { ...toast, id: (nextId += 1) }]);
  }

  function dismiss(id: number) {
    setToasts((curr) => curr.filter((t) => t.id !== id));
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className="fixed top-16 right-4 z-[var(--z-toast)] flex flex-col gap-2 w-[min(360px,calc(100vw-2rem))]"
        aria-live="polite"
        aria-relevant="additions"
      >
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const variant = toast.variant ?? "info";
  const { fg, icon: DefaultIcon } = VARIANT[variant];
  const isError = variant === "error";

  // Errors persist (they may need a decision); everything else self-dismisses.
  useEffect(() => {
    if (isError) return;
    const timer = window.setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [isError, onDismiss]);

  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 p-3 rounded-[var(--radius-md)]",
        "bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-lg)]",
        "motion-reduce:transition-none",
      )}
    >
      <span aria-hidden className="shrink-0 mt-0.5" style={{ color: fg }}>
        {toast.icon ?? <DefaultIcon className="w-[var(--icon)] h-[var(--icon)]" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {toast.title}
        </p>
        {toast.description && (
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] break-words">
            {toast.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Close"
        className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-[var(--radius-sm)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
