import { useDraggable } from "@dnd-kit/core";
import { ChevronDown, FileText, GripVertical, LogOut } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Checkbox } from "../../components/ui/Checkbox";
import { StatusPill } from "../../components/ui/StatusPill";
import { cn } from "../../lib/cn";
import type { DischargePatient } from "./types";

type DischargeCardProps = {
  patient: DischargePatient;
  onToggleChecklist: (patientId: string, itemId: string) => void;
  onGenerateSummary: (patient: DischargePatient) => void;
  onDischarge: (patient: DischargePatient) => void;
  overlay?: boolean;
};

export function DischargeCard({
  patient,
  onToggleChecklist,
  onGenerateSummary,
  onDischarge,
  overlay = false,
}: DischargeCardProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: patient.id,
    data: { kind: "patient", patient },
    disabled: overlay,
  });

  const done = patient.checklists.filter((c) => c.isCompleted).length;
  const total = patient.checklists.length;
  const allDone = total > 0 && done === total;

  // Discharge needs both a signed summary and a complete checklist. Summary is
  // the more fundamental blocker, so its message takes priority.
  const dischargeBlocked = !patient.summarySigned || !allDone;
  const gateKey = !patient.summarySigned
    ? "discharge.card.summaryNotSigned"
    : "discharge.card.tasksOutstanding";
  // The summary is reachable while unsigned (so a card dragged ahead can still be
  // signed) and at the Ready step for a final review of the signed document.
  const showSummaryButton =
    !patient.summarySigned || patient.status === "READY";

  return (
    <article
      ref={overlay ? undefined : setNodeRef}
      className={cn(
        "bg-[var(--color-surface)] border border-[var(--color-border-strong)] rounded-[var(--radius-md)]",
        "shadow-[var(--shadow-sm)] flex flex-col",
        overlay ? "shadow-[var(--shadow-lg)] cursor-grabbing" : "",
        !overlay && isDragging && "opacity-0",
      )}
    >
      <div className="flex items-start gap-2 p-3">
        {/* Drag handle is the only grab affordance, so checklist clicks don't
            start a drag. */}
        <button
          type="button"
          aria-label={t("discharge.card.dragHandle")}
          className="mt-0.5 text-[var(--color-text-muted)] cursor-grab focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] rounded-[var(--radius-sm)]"
          style={{ touchAction: "none" }}
          {...(overlay ? {} : attributes)}
          {...(overlay ? {} : listeners)}
        >
          <GripVertical className="w-[var(--icon)] h-[var(--icon)]" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-[var(--fw-semibold)] text-[var(--color-text)] truncate">
              {patient.name}
            </span>
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={t("discharge.card.toggleChecklist")}
              onClick={() => setExpanded((v) => !v)}
              className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-[var(--radius-sm)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
            >
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform duration-[var(--motion-fast)]",
                  expanded && "rotate-180",
                )}
              />
            </button>
          </div>
          <div className="flex items-center gap-2 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
            <span>{patient.mrn}</span>
            <span aria-hidden>·</span>
            <span>{patient.bed}</span>
          </div>

          {/* Progress indicator */}
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-[var(--radius-full)] bg-[var(--color-surface-2)] overflow-hidden">
              <div
                className="h-full rounded-[var(--radius-full)]"
                style={{
                  width: total ? `${(done / total) * 100}%` : "0%",
                  backgroundColor: allDone
                    ? "var(--color-success)"
                    : "var(--color-primary)",
                }}
              />
            </div>
            <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] tabular-nums shrink-0">
              {t("discharge.card.tasksDone", { done, total })}
            </span>
          </div>

          {/* Discharge-summary status — visible at every stage so the document's
              readiness is never hidden. */}
          <div className="mt-2">
            <StatusPill
              kind={patient.summarySigned ? "stable" : "pending"}
              label={t(
                patient.summarySigned
                  ? "discharge.card.summarySigned"
                  : "discharge.card.summaryPending",
              )}
            />
          </div>
        </div>
      </div>

      {expanded && (
        <div className="px-3 pb-3 flex flex-col gap-1 border-t border-[var(--color-border)] pt-2">
          {patient.checklists.map((item) => (
            <Checkbox
              key={item.id}
              checked={item.isCompleted}
              onChange={() => onToggleChecklist(patient.id, item.id)}
              label={t(item.textKey as never)}
            />
          ))}
        </div>
      )}

      {showSummaryButton && (
        <div className="px-3 pb-3">
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            leadingIcon={<FileText className="w-[var(--icon)] h-[var(--icon)]" />}
            onClick={() => onGenerateSummary(patient)}
          >
            {t(
              patient.summarySigned
                ? "discharge.card.reviewSummary"
                : "discharge.card.generateSummary",
            )}
          </Button>
        </div>
      )}

      {/* Terminal action: gated on a signed summary AND every clearance task
          being complete (§8 "disable, not hide, and explain why"). The button
          opens the §6 confirmation; it does not discharge directly. */}
      {patient.status === "READY" && (
        <div className="px-3 pb-3 flex flex-col gap-1.5">
          {dischargeBlocked && (
            <p
              id={`discharge-gate-${patient.id}`}
              className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] text-center"
            >
              {t(gateKey)}
            </p>
          )}
          <Button
            variant="primary"
            size="sm"
            fullWidth
            disabled={dischargeBlocked}
            aria-describedby={
              dischargeBlocked ? `discharge-gate-${patient.id}` : undefined
            }
            leadingIcon={<LogOut className="w-[var(--icon)] h-[var(--icon)]" />}
            onClick={() => onDischarge(patient)}
          >
            {t("discharge.card.dischargePatient")}
          </Button>
        </div>
      )}
    </article>
  );
}
