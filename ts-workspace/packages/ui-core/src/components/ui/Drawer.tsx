import * as RadixDialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type DrawerSize = "md" | "lg" | "xl";

const SIZE_CLASS: Record<DrawerSize, string> = {
  md: "max-w-[480px]",
  lg: "max-w-[640px]",
  xl: "max-w-[840px]",
};

type DrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: DrawerSize;
};

// Right-hand side sheet built on Radix Dialog: focus-trapped, Esc closes, focus
// returns to trigger. Hosts forms / document views without losing page context.
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "lg",
}: DrawerProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-[var(--z-overlay)] bg-[rgba(20,32,43,0.45)]" />
        <RadixDialog.Content
          className={cn(
            "fixed inset-y-0 right-0 z-[var(--z-modal)] w-full bg-[var(--color-bg)]",
            "border-l border-[var(--color-border)] shadow-[var(--shadow-lg)]",
            "flex flex-col",
            SIZE_CLASS[size],
          )}
        >
          <header className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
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

          <div className="flex-1 overflow-y-auto p-5">{children}</div>

          {footer && (
            <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t border-[var(--color-border)] bg-[var(--color-surface)] flex-wrap">
              {footer}
            </footer>
          )}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
