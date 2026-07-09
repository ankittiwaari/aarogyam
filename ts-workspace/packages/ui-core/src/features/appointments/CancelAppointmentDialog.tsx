import { Ban } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import type { Doctor } from "../../lib/clinic";
import { formatIndianDate, formatIndianMobile } from "../../lib/format";
import { slotRangeLabel } from "./scheduleSlots";
import type { Appointment } from "./types";

type CancelAppointmentDialogProps = {
  appointment: Appointment | null;
  doctor: Doctor | undefined;
  date: Date;
  onClose: () => void;
  onConfirm: (id: string) => void;
};

// §6 destructive-action confirm: names the action + patient (≥2 identifiers:
// name + UHID/mobile) + the consequence, uses a `danger` verb button, and is
// non-dismissable so an accidental Esc / backdrop click can't drop a booking.
// The header Close (X) is the first focusable element, so the danger button is
// never auto-focused.
export function CancelAppointmentDialog({
  appointment,
  doctor,
  date,
  onClose,
  onConfirm,
}: CancelAppointmentDialogProps) {
  const { t } = useTranslation();

  if (!appointment) return null;

  // Second identifier: UHID if the patient is registered, else their mobile.
  const identifier = appointment.patientMrn
    ? `${t("appointments.detail.uhid")} ${appointment.patientMrn}`
    : formatIndianMobile(appointment.patientMobile);

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      size="sm"
      dismissable={false}
      title={t("appointments.cancel.title")}
      description={`${appointment.patientName} · ${identifier}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t("appointments.cancel.keep")}
          </Button>
          <Button
            variant="danger"
            leadingIcon={<Ban className="h-[var(--icon)] w-[var(--icon)]" />}
            onClick={() => onConfirm(appointment.id)}
          >
            {t("appointments.cancel.confirm")}
          </Button>
        </>
      }
    >
      <p className="text-[length:var(--font-size-sm)] leading-[var(--lh-normal)] text-[var(--color-text)]">
        {t("appointments.cancel.body", {
          name: appointment.patientName,
          id: identifier,
          doctor: doctor?.name ?? "—",
          time: slotRangeLabel(appointment.slot),
          date: formatIndianDate(date),
        })}
      </p>
    </Dialog>
  );
}
