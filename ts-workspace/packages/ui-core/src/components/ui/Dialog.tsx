import * as RadixDialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type DialogSize = "sm" | "md" | "lg";

const SIZE_CLASS: Record<DialogSize, string> = {
  sm: "max-w-[400px]",
  md: "max-w-[520px]",
  lg: "max-w-[720px]",
};

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  // Destructive confirms shouldn't close on backdrop/Esc by accident.
  dismissable?: boolean;
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  dismissable = true,
}: DialogProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-[var(--z-overlay)] bg-[rgba(20,32,43,0.45)]" />
        <RadixDialog.Content
          onEscapeKeyDown={(e) => {
            if (!dismissable) e.preventDefault();
          }}
          onInteractOutside={(e) => {
            if (!dismissable) e.preventDefault();
          }}
          className={cn(
            "fixed left-1/2 top-1/2 z-[var(--z-modal)] -translate-x-1/2 -translate-y-1/2",
            "w-[calc(100vw-2rem)] bg-[var(--color-surface)] text-[var(--color-text)]",
            "rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-[var(--shadow-lg)]",
            "flex flex-col max-h-[calc(100vh-4rem)]",
            SIZE_CLASS[size],
          )}
        >
          <header className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
            <div className="flex flex-col gap-1 min-w-0">
              <RadixDialog.Title className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
                {title}
              </RadixDialog.Title>
              {description && (
                <RadixDialog.Description className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
                  {description}
                </RadixDialog.Description>
              )}
            </div>
            <RadixDialog.Close
              className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
              aria-label="Close"
            >
              <X className="w-[var(--icon)] h-[var(--icon)]" />
            </RadixDialog.Close>
          </header>

          <div className="px-5 py-2 overflow-y-auto">{children}</div>

          {footer && (
            <footer className="flex items-center justify-end gap-2 px-5 pt-3 pb-5 flex-wrap">
              {footer}
            </footer>
          )}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
