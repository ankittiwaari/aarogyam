import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import { QUEUE_STATUS_META } from "./queueStatus";
import type { QueueStatus } from "./types";

export function QueueStatusBadge({
  status,
  className,
}: {
  status: QueueStatus;
  className?: string;
}) {
  const { t } = useTranslation();
  const meta = QUEUE_STATUS_META[status];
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
