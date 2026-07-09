import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { Textarea } from "../../components/ui/Textarea";
import { cn } from "../../lib/cn";
import type { MedicationSchedule, Patient } from "./types";

export type MedAction = "ADMINISTERED" | "REFUSED" | "HELD";

const REASON_PRESETS: Record<
  "REFUSED" | "HELD",
  Array<"declined" | "npo" | "clinicalHold" | "unavailable" | "vitalsOut">
> = {
  REFUSED: ["declined", "npo", "unavailable"],
  HELD: ["clinicalHold", "vitalsOut", "npo"],
};

type MedActionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  med: MedicationSchedule | null;
  patient: Patient | null;
  action: MedAction;
  onConfirm: (action: MedAction, reason?: string) => void;
};

export function MedActionDialog({
  open,
  onOpenChange,
  med,
  patient,
  action,
  onConfirm,
}: MedActionDialogProps) {
  const { t } = useTranslation();
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(false);

  if (!med || !patient) return null;

  const needsReason = action === "REFUSED" || action === "HELD";
  const titleKey =
    action === "ADMINISTERED"
      ? "nursing.medDialog.titleAdminister"
      : action === "REFUSED"
        ? "nursing.medDialog.titleRefuse"
        : "nursing.medDialog.titleHold";

  const confirmLabelKey =
    action === "ADMINISTERED"
      ? "nursing.medDialog.confirmAdminister"
      : action === "REFUSED"
        ? "nursing.medDialog.confirmRefuse"
        : "nursing.medDialog.confirmHold";

  function handleConfirm() {
    if (needsReason && reason.trim() === "") {
      setReasonError(true);
      return;
    }
    onConfirm(action, needsReason ? reason.trim() : undefined);
    setReason("");
    setReasonError(false);
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      setReason("");
      setReasonError(false);
    }
    onOpenChange(next);
  }

  const presets = needsReason ? REASON_PRESETS[action] : [];

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={t(titleKey)}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={() => handleOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            variant={action === "ADMINISTERED" ? "primary" : "secondary"}
            onClick={handleConfirm}
          >
            {t(confirmLabelKey)}
          </Button>
        </>
      }
    >
      {/* Two-identifier verification (§6): name + MRN always shown before a
          medication write, plus exactly what is being given. */}
      <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3 flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-[var(--fw-semibold)] text-[var(--color-text)]">
            {patient.name}
          </span>
          <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
            {patient.mrn}
          </span>
        </div>
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
          {t("nursing.medDialog.bed")}: {patient.bed}
        </span>
        <div className="mt-2 pt-2 border-t border-[var(--color-border)] flex flex-col gap-0.5">
          <span className="font-[var(--fw-medium)] text-[var(--color-text)]">
            {med.drugName}
          </span>
          <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
            {med.dosage} · {med.route} · {med.scheduledTime}
          </span>
        </div>
      </div>

      {needsReason && (
        <div className="mt-3 flex flex-col gap-1.5">
          <label
            htmlFor="med-reason"
            className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]"
          >
            {t("nursing.medDialog.reasonLabel")}
            <span aria-hidden className="ml-1 text-[var(--color-danger)]">
              *
            </span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setReason(t(`nursing.medDialog.reasons.${key}`));
                  setReasonError(false);
                }}
                className={cn(
                  "px-2 py-1 rounded-[var(--radius-full)] border text-[length:var(--font-size-xs)]",
                  "border-[var(--color-border-strong)] text-[var(--color-text-secondary)]",
                  "hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                )}
              >
                {t(`nursing.medDialog.reasons.${key}`)}
              </button>
            ))}
          </div>
          <Textarea
            id="med-reason"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (reasonError) setReasonError(false);
            }}
            aria-invalid={reasonError || undefined}
            placeholder={t("nursing.medDialog.reasonPlaceholder")}
          />
          {reasonError && (
            <p role="alert" className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]">
              {t("nursing.medDialog.reasonRequired")}
            </p>
          )}
        </div>
      )}
    </Dialog>
  );
}
