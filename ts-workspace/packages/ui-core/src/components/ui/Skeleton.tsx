import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type SkeletonProps = HTMLAttributes<HTMLDivElement>;

export function Skeleton({ className, ...rest }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "bg-[var(--color-surface-2)] rounded-[var(--radius-sm)]",
        "animate-pulse",
        className,
      )}
      {...rest}
    />
  );
}
