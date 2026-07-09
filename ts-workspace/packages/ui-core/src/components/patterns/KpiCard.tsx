import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Card } from "../ui/Card";
import { Skeleton } from "../ui/Skeleton";
import { StatusPill, type StatusKind } from "../ui/StatusPill";

export type KpiTrend = {
  direction: "up" | "down";
  delta: string;
  // Whether "up" is the good direction for this metric.
  // (Rising occupancy → up=bad. Rising admissions → up=good. Encode it here.)
  goodWhen: "up" | "down";
  caption?: ReactNode;
};

type KpiCardProps = {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  icon?: LucideIcon;
  trend?: KpiTrend;
  status?: { kind: StatusKind; label: ReactNode };
  // Whole-card drilldown — required for real metrics per the dashboard skill.
  onClick?: () => void;
  ariaLabel?: string;
  loading?: boolean;
  className?: string;
};

const CARD_PADDING = "p-4";

function trendKind(trend: KpiTrend): "stable" | "critical" {
  return trend.direction === trend.goodWhen ? "stable" : "critical";
}

export function KpiCard({
  label,
  value,
  unit,
  icon: Icon,
  trend,
  status,
  onClick,
  ariaLabel,
  loading,
  className,
}: KpiCardProps) {
  const trendColour = trend
    ? trendKind(trend) === "stable"
      ? "var(--color-success)"
      : "var(--color-danger)"
    : undefined;
  const TrendIcon = trend?.direction === "down" ? ArrowDownRight : ArrowUpRight;

  const body = loading ? (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-4 w-20" />
    </div>
  ) : (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] truncate">
          {label}
        </span>
        {Icon && (
          <Icon
            aria-hidden
            className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-text-muted)] shrink-0"
          />
        )}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-3xl font-[var(--fw-semibold)] text-[var(--color-text)] tabular-nums leading-[var(--lh-tight)]">
          {value}
        </span>
        {unit && (
          <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
            {unit}
          </span>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 mt-1 min-h-[1.25rem]">
        {trend ? (
          <span
            className="inline-flex items-center gap-1 text-[length:var(--font-size-xs)] tabular-nums"
            style={{ color: trendColour }}
          >
            <TrendIcon aria-hidden className="w-3.5 h-3.5" />
            <span>{trend.delta}</span>
            {trend.caption && (
              <span className="text-[var(--color-text-muted)] ml-1">
                {trend.caption}
              </span>
            )}
          </span>
        ) : (
          <span />
        )}
        {status && <StatusPill kind={status.kind} label={status.label} />}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        disabled={loading}
        className={cn(
          "bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-sm)]",
          "text-left w-full transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
          "hover:bg-[var(--color-surface-2)]",
          "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
          "disabled:cursor-default disabled:hover:bg-[var(--color-surface)]",
          CARD_PADDING,
          className,
        )}
      >
        {body}
      </button>
    );
  }

  return <Card className={cn(CARD_PADDING, className)}>{body}</Card>;
}
