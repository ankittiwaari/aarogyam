import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { StatusPill } from "../../components/ui/StatusPill";
import type { DischargePatient } from "./types";

type DischargeConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: DischargePatient | null;
  onConfirm: (patientId: string) => void;
};

// §6 destructive-action confirm: names the action + patient (≥2 identifiers) +
// the consequence, uses a `danger` verb button, and is non-dismissable so an
// accidental Esc / backdrop click can never finalize an irreversible discharge.
// The Dialog's header Close (X) is the first focusable element, so the danger
// button is never auto-focused.
export function DischargeConfirmDialog({
  open,
  onOpenChange,
  patient,
  onConfirm,
}: DischargeConfirmDialogProps) {
  const { t } = useTranslation();

  if (!patient) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      dismissable={false}
      title={t("discharge.confirm.title")}
      description={`${patient.name} · ${patient.mrn} · ${patient.bed}`}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="danger"
            leadingIcon={<LogOut className="w-[var(--icon)] h-[var(--icon)]" />}
            onClick={() => onConfirm(patient.id)}
          >
            {t("discharge.confirm.confirm")}
          </Button>
        </>
      }
    >
      <p className="text-[length:var(--font-size-sm)] text-[var(--color-text)] leading-[var(--lh-normal)]">
        {t("discharge.confirm.body", {
          name: patient.name,
          mrn: patient.mrn,
          bed: patient.bed,
        })}
      </p>
      <div className="mt-3">
        <StatusPill
          kind="stable"
          label={t("discharge.confirm.summarySigned")}
        />
      </div>
    </Dialog>
  );
}
