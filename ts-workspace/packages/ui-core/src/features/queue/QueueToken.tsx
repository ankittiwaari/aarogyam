import { cn } from "../../lib/cn";

type Size = "sm" | "md" | "lg" | "xl";
type Tone = "serving" | "waiting" | "muted";

const SIZE: Record<Size, string> = {
  sm: "text-[length:var(--font-size-sm)] px-2 py-0.5",
  md: "text-[length:var(--font-size-body)] px-2.5 py-1",
  lg: "text-2xl px-3 py-1.5",
  xl: "text-5xl px-5 py-3",
};

const TONE: Record<Tone, string> = {
  serving:
    "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary-subtle)]",
  waiting:
    "border-[var(--color-border-strong)] text-[var(--color-text)] bg-[var(--color-surface)]",
  muted:
    "border-[var(--color-border)] text-[var(--color-text-muted)] bg-[var(--color-surface-2)]",
};

// The token chip. Tabular numerals so digits never jitter; sized to context
// (sm in lists → xl on the wall display).
export function QueueToken({
  value,
  size = "md",
  tone = "waiting",
  className,
}: {
  value: string;
  size?: Size;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-[var(--radius-md)] border",
        "font-[var(--fw-semibold)] tabular-nums tracking-wide",
        SIZE[size],
        TONE[tone],
        className,
      )}
    >
      {value}
    </span>
  );
}
