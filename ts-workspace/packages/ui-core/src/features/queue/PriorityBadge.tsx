import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import { QUEUE_PRIORITY_META } from "./queueStatus";
import type { QueuePriority } from "./types";

// Priority as colour + icon + text (never colour alone). `normal` renders
// nothing unless `showNormal` is set, to avoid badge clutter on routine tokens.
export function PriorityBadge({
  priority,
  showNormal = false,
  className,
}: {
  priority: QueuePriority;
  showNormal?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  if (priority === "normal" && !showNormal) return null;

  const meta = QUEUE_PRIORITY_META[priority];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-full)]",
        "text-[length:var(--font-size-xs)] font-[var(--fw-medium)] whitespace-nowrap",
        className,
      )}
      style={{ color: meta.fg, backgroundColor: meta.bg }}
    >
      <Icon aria-hidden className="w-3.5 h-3.5 shrink-0" />
      <span>{t(meta.labelKey)}</span>
    </span>
  );
}
