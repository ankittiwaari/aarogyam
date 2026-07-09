import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Minus,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export type StatusKind =
  | "critical"
  | "caution"
  | "stable"
  | "pending"
  | "neutral";

type StatusMeta = {
  fg: string;
  bg: string;
  icon: LucideIcon;
};

const STATUS: Record<StatusKind, StatusMeta> = {
  critical: {
    fg: "var(--color-critical)",
    bg: "var(--color-danger-subtle)",
    icon: AlertTriangle,
  },
  caution: {
    fg: "var(--color-caution)",
    bg: "var(--color-warning-subtle)",
    icon: AlertCircle,
  },
  stable: {
    fg: "var(--color-stable)",
    bg: "var(--color-success-subtle)",
    icon: CheckCircle2,
  },
  pending: {
    fg: "var(--color-pending)",
    bg: "var(--color-info-subtle)",
    icon: Clock,
  },
  neutral: {
    fg: "var(--color-neutral)",
    bg: "var(--color-surface-2)",
    icon: Minus,
  },
};

type StatusPillProps = {
  kind: StatusKind;
  label: ReactNode;
  className?: string;
};

// Status is always icon + text + colour — never colour alone (§6, §10).
export function StatusPill({ kind, label, className }: StatusPillProps) {
  const { fg, bg, icon: Icon } = STATUS[kind];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-full)]",
        "text-[length:var(--font-size-xs)] font-[var(--fw-medium)]",
        className,
      )}
      style={{ color: fg, backgroundColor: bg }}
    >
      <Icon aria-hidden className="w-3.5 h-3.5" />
      <span>{label}</span>
    </span>
  );
}
