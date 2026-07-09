import {
  Check,
  CheckCircle2,
  Pause,
  X,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import {
  CURRENT_SLOT_INDEX,
  TIME_SLOTS,
  slotPosition,
} from "./mockData";
import { MedActionDialog, type MedAction } from "./MedActionDialog";
import { PatientAlertBadges } from "./PatientAlertBadges";
import type { MedicationSchedule, MedicationStatus, Patient } from "./types";

type EmarGridProps = {
  patients: Patient[];
  medications: MedicationSchedule[];
  onUpdateMedication: (
    medId: string,
    status: MedicationStatus,
    reason?: string,
  ) => void;
};

type PendingAction = {
  med: MedicationSchedule;
  patient: Patient;
  action: MedAction;
};

export function EmarGrid({
  patients,
  medications,
  onUpdateMedication,
}: EmarGridProps) {
  const { t } = useTranslation();
  const [pending, setPending] = useState<PendingAction | null>(null);

  // Group medications under their patient so the matrix reads patient → drugs.
  const rows = useMemo(
    () =>
      patients
        .map((patient) => ({
          patient,
          meds: medications.filter((m) => m.patientId === patient.id),
        }))
        .filter((r) => r.meds.length > 0),
    [patients, medications],
  );

  function openAction(med: MedicationSchedule, patient: Patient, action: MedAction) {
    setPending({ med, patient, action });
  }

  function confirm(action: MedAction, reason?: string) {
    if (!pending) return;
    onUpdateMedication(pending.med.id, action, reason);
    setPending(null);
  }

  return (
    <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
      <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr className="bg-[var(--color-surface-2)]">
            <th
              scope="col"
              className="text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 sticky left-0 bg-[var(--color-surface-2)] z-[1] min-w-[200px]"
            >
              {t("nursing.emar.patient")}
            </th>
            <th
              scope="col"
              className="text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 min-w-[200px]"
            >
              {t("nursing.emar.medication")}
            </th>
            {TIME_SLOTS.map((slot, idx) => {
              const pos = slotPosition(slot);
              return (
                <th
                  key={slot}
                  scope="col"
                  aria-current={idx === CURRENT_SLOT_INDEX ? "time" : undefined}
                  className={cn(
                    "text-center font-[var(--fw-semibold)] px-3 py-2 tabular-nums min-w-[140px]",
                    pos === "current"
                      ? "text-[var(--color-primary)] bg-[var(--color-primary-subtle)]"
                      : "text-[var(--color-text-secondary)]",
                  )}
                >
                  {slot}
                  {pos === "current" && (
                    <span className="block text-[length:10px] font-[var(--fw-medium)] uppercase tracking-wide">
                      {t("nursing.emar.now")}
                    </span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ patient, meds }) =>
            meds.map((med, medIndex) => (
              <tr
                key={med.id}
                className="border-t border-[var(--color-border)] align-top"
              >
                {medIndex === 0 && (
                  <th
                    scope="rowgroup"
                    rowSpan={meds.length}
                    className="text-left px-3 py-2 align-top sticky left-0 bg-[var(--color-surface)] z-[1] border-r border-[var(--color-border)]"
                  >
                    <PatientAlertBadges patient={patient} showBed />
                  </th>
                )}
                <td className="px-3 py-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-[var(--fw-medium)] text-[var(--color-text)]">
                      {med.drugName}
                    </span>
                    <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                      {med.dosage} · {med.route}
                    </span>
                  </div>
                </td>
                {TIME_SLOTS.map((slot) => {
                  const here = med.scheduledTime === slot;
                  const pos = slotPosition(slot);
                  return (
                    <td
                      key={slot}
                      className={cn(
                        "px-2 py-2 text-center border-l border-[var(--color-border)]",
                        pos === "past" && "bg-[var(--color-surface-2)]/40",
                        pos === "current" && "bg-[var(--color-primary-subtle)]/40",
                      )}
                    >
                      {here ? (
                        <MedCell
                          med={med}
                          overdue={pos === "past" && med.status === "PENDING"}
                          onAction={(action) =>
                            openAction(med, patient, action)
                          }
                        />
                      ) : (
                        <span className="text-[var(--color-text-muted)]" aria-hidden>
                          ·
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            )),
          )}
        </tbody>
      </table>

      <MedActionDialog
        open={pending !== null}
        onOpenChange={(o) => !o && setPending(null)}
        med={pending?.med ?? null}
        patient={pending?.patient ?? null}
        action={pending?.action ?? "ADMINISTERED"}
        onConfirm={confirm}
      />
    </div>
  );
}

function MedCell({
  med,
  overdue,
  onAction,
}: {
  med: MedicationSchedule;
  overdue: boolean;
  onAction: (action: MedAction) => void;
}) {
  const { t } = useTranslation();

  if (med.status === "PENDING") {
    return (
      <div className="flex flex-col items-center gap-1">
        {overdue && (
          <span className="text-[length:10px] uppercase tracking-wide font-[var(--fw-semibold)] text-[var(--color-danger)]">
            {t("nursing.emar.overdue")}
          </span>
        )}
        <div className="inline-flex items-center gap-1">
          <ActionButton
            label={t("nursing.emar.actions.administer")}
            tone="success"
            onClick={() => onAction("ADMINISTERED")}
          >
            <Check className="w-4 h-4" />
          </ActionButton>
          <ActionButton
            label={t("nursing.emar.actions.refuse")}
            tone="danger"
            onClick={() => onAction("REFUSED")}
          >
            <X className="w-4 h-4" />
          </ActionButton>
          <ActionButton
            label={t("nursing.emar.actions.hold")}
            tone="warning"
            onClick={() => onAction("HELD")}
          >
            <Pause className="w-4 h-4" />
          </ActionButton>
        </div>
      </div>
    );
  }

  return <StatusTag status={med.status} reason={med.reason} />;
}

function ActionButton({
  label,
  tone,
  onClick,
  children,
}: {
  label: string;
  tone: "success" | "danger" | "warning";
  onClick: () => void;
  children: React.ReactNode;
}) {
  const toneClass = {
    success:
      "border-[var(--color-success)] text-[var(--color-success)] hover:bg-[var(--color-success-subtle)]",
    danger:
      "border-[var(--color-danger)] text-[var(--color-danger)] hover:bg-[var(--color-danger-subtle)]",
    warning:
      "border-[var(--color-warning)] text-[var(--color-warning)] hover:bg-[var(--color-warning-subtle)]",
  }[tone];

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-md)] border bg-[var(--color-surface)]",
        "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
        "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
        toneClass,
      )}
    >
      {children}
    </button>
  );
}

function StatusTag({
  status,
  reason,
}: {
  status: Exclude<MedicationStatus, "PENDING">;
  reason?: string;
}) {
  const { t } = useTranslation();
  const meta = {
    ADMINISTERED: {
      icon: CheckCircle2,
      color: "var(--color-success)",
      bg: "var(--color-success-subtle)",
      labelKey: "nursing.emar.status.administered" as const,
    },
    REFUSED: {
      icon: XCircle,
      color: "var(--color-danger)",
      bg: "var(--color-danger-subtle)",
      labelKey: "nursing.emar.status.refused" as const,
    },
    HELD: {
      icon: Pause,
      color: "var(--color-warning)",
      bg: "var(--color-warning-subtle)",
      labelKey: "nursing.emar.status.held" as const,
    },
  }[status];
  const Icon = meta.icon;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[var(--radius-full)] text-[length:var(--font-size-xs)] font-[var(--fw-medium)]"
      style={{ color: meta.color, backgroundColor: meta.bg }}
      title={reason ? `${t(meta.labelKey)} — ${reason}` : t(meta.labelKey)}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden />
      {t(meta.labelKey)}
    </span>
  );
}
