import { CalendarX2, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { cn } from "../../lib/cn";
import { formatIsoTime } from "../../lib/format";
import { RADIOLOGY_MODALITIES, type Modality } from "./panels";
import { RadiologyStatusBadge } from "./StatusBadges";
import type { RadiologyTask } from "./types";

type ModalityFilter = Modality | "ALL";

type ModalityWorklistProps = {
  tasks: RadiologyTask[];
  onOpenTask: (task: RadiologyTask) => void;
};

// PART B.1 — Modality scheduling worklist with quick-filters and a time-ordered
// list of today's studies. Selecting a study opens the reporting view (or the
// finished report, if already signed off).
export function ModalityWorklist({ tasks, onOpenTask }: ModalityWorklistProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<ModalityFilter>("ALL");

  const filtered = tasks
    .filter((task) => filter === "ALL" || task.modality === filter)
    .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

  const filters: ModalityFilter[] = ["ALL", ...RADIOLOGY_MODALITIES];

  return (
    <div className="flex flex-col gap-[var(--space-section)]">
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("diagnostics.radiology.filterLabel")}>
        {filters.map((value) => {
          const count = value === "ALL" ? tasks.length : tasks.filter((task) => task.modality === value).length;
          const label = value === "ALL" ? t("diagnostics.radiology.allModalities") : t(`diagnostics.modality.${value}`);
          return (
            <Button
              key={value}
              variant={filter === value ? "primary" : "secondary"}
              size="sm"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label} ({count})
            </Button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarX2 className="w-8 h-8" />}
          title={t("diagnostics.radiology.emptyTitle")}
          description={t("diagnostics.radiology.emptyBody")}
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {filtered.map((task) => {
            const signed = task.status === "SIGNED_OFF";
            return (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => onOpenTask(task)}
                  className={cn(
                    "w-full flex items-center gap-4 px-4 py-3 text-left",
                    "rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]",
                    "min-h-[var(--tap-min)] transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                    "hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                  )}
                >
                  <span className="flex flex-col items-center justify-center shrink-0 w-16 border-r border-[var(--color-border)] pr-4">
                    <span className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)] tabular-nums">
                      {formatIsoTime(task.scheduledTime)}
                    </span>
                    <span className="text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] text-[var(--color-primary)]">
                      {t(`diagnostics.modality.${task.modality}`)}
                    </span>
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-[var(--fw-medium)] text-[var(--color-text)] truncate">
                      {task.patientName}
                    </span>
                    <span className="block text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
                      {t("patientBanner.uhid")} {task.mrn}
                    </span>
                  </span>

                  <RadiologyStatusBadge status={task.status} />

                  <span className="shrink-0 text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-primary)] inline-flex items-center gap-1">
                    {signed ? t("diagnostics.viewer.viewReport") : t("diagnostics.radiology.report")}
                    <ChevronRight className="w-[var(--icon)] h-[var(--icon)]" aria-hidden />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
