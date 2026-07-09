import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";

const button = cva(
  [
    "inline-flex items-center justify-center gap-2 select-none",
    "rounded-[var(--radius-md)] font-medium",
    "h-[var(--control-h)] text-[length:var(--font-size-body)]",
    "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
    "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
    "disabled:opacity-50 disabled:pointer-events-none",
  ].join(" "),
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] active:bg-[var(--color-primary-active)]",
        secondary:
          "bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border-strong)] hover:bg-[var(--color-surface-2)]",
        ghost:
          "bg-transparent text-[var(--color-text)] hover:bg-[var(--color-surface-2)]",
        danger:
          "bg-[var(--color-danger)] text-white hover:brightness-110 active:brightness-95",
      },
      size: {
        md: "px-4 min-w-[80px]",
        sm: "px-3 text-[length:var(--font-size-sm)] min-w-[64px]",
        icon: "w-[var(--control-h)] px-0 min-w-0",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "md",
      fullWidth: false,
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof button> & {
    isLoading?: boolean;
    loadingLabel?: string;
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
    ref?: Ref<HTMLButtonElement>;
  };

export function Button({
  className,
  variant,
  size,
  fullWidth,
  isLoading = false,
  loadingLabel,
  leadingIcon,
  trailingIcon,
  disabled,
  children,
  type = "button",
  ref,
  ...rest
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(button({ variant, size, fullWidth }), className)}
      {...rest}
    >
      {isLoading ? (
        <>
          <Loader2
            aria-hidden
            className="animate-spin w-[var(--icon)] h-[var(--icon)]"
          />
          <span>{loadingLabel ?? children}</span>
        </>
      ) : (
        <>
          {leadingIcon}
          {children}
          {trailingIcon}
        </>
      )}
    </button>
  );
}
