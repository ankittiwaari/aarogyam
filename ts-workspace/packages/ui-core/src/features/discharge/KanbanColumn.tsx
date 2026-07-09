import { useDroppable } from "@dnd-kit/core";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import { DischargeCard } from "./DischargeCard";
import { STATUS_META } from "./dischargeStatus";
import type { DischargePatient, DischargeStatus } from "./types";

type KanbanColumnProps = {
  status: DischargeStatus;
  patients: DischargePatient[];
  onToggleChecklist: (patientId: string, itemId: string) => void;
  onGenerateSummary: (patient: DischargePatient) => void;
  onDischarge: (patient: DischargePatient) => void;
};

export function KanbanColumn({
  status,
  patients,
  onToggleChecklist,
  onGenerateSummary,
  onDischarge,
}: KanbanColumnProps) {
  const { t } = useTranslation();
  const meta = STATUS_META[status];
  const { setNodeRef, isOver } = useDroppable({
    id: `col:${status}`,
    data: { kind: "column", status },
  });

  return (
    <div className="flex flex-col w-72 shrink-0 bg-[var(--color-surface-2)]/40 rounded-[var(--radius-lg)] border border-[var(--color-border)]">
      <header
        className="flex items-center justify-between gap-2 px-3 py-2 rounded-t-[var(--radius-lg)] border-b"
        style={{
          backgroundColor: meta.headerBg,
          borderColor: "var(--color-border)",
        }}
      >
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: meta.accent }}
          />
          <h2
            className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)]"
            style={{ color: meta.accent }}
          >
            {t(meta.labelKey)}
          </h2>
        </span>
        <span
          className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-[var(--radius-full)] bg-[var(--color-surface)] text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] tabular-nums"
          style={{ color: meta.accent }}
        >
          {patients.length}
        </span>
      </header>

      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 min-h-[120px] p-2 flex flex-col gap-2 rounded-b-[var(--radius-lg)]",
          "transition-colors duration-[var(--motion-fast)]",
          isOver && "bg-[var(--color-primary-subtle)]",
        )}
      >
        {patients.map((patient) => (
          <DischargeCard
            key={patient.id}
            patient={patient}
            onToggleChecklist={onToggleChecklist}
            onGenerateSummary={onGenerateSummary}
            onDischarge={onDischarge}
          />
        ))}
        {patients.length === 0 && (
          <p className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] text-center py-6">
            {t("discharge.column.empty")}
          </p>
        )}
      </div>
    </div>
  );
}
