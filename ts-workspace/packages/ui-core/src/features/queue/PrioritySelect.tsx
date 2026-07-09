import { useTranslation } from "react-i18next";
import { Select } from "../../components/ui/Select";
import { QUEUE_PRIORITIES } from "./queueStatus";
import type { QueuePriority } from "./types";

// Compact priority override for a waiting token. Native select keeps it
// keyboard- and screen-reader-friendly without a bespoke menu primitive.
export function PrioritySelect({
  value,
  onChange,
  ariaLabel,
  className,
}: {
  value: QueuePriority;
  onChange: (priority: QueuePriority) => void;
  ariaLabel: string;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <Select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as QueuePriority)}
      className={className}
    >
      {QUEUE_PRIORITIES.map((p) => (
        <option key={p} value={p}>
          {t(`queue.priority.${p}`)}
        </option>
      ))}
    </Select>
  );
}
