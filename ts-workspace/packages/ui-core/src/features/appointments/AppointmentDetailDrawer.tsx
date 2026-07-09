import {
  Ban,
  CheckCircle2,
  RotateCcw,
  Stethoscope,
  UserCheck,
  UserX,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Drawer } from "../../components/ui/Drawer";
import type { Doctor } from "../../lib/clinic";
import { formatIndianDate, formatIndianMobile } from "../../lib/format";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";
import {
  APPOINTMENT_TRANSITIONS,
  canCancel,
  type AppointmentStatus,
} from "./appointmentStatus";
import { slotRangeLabel } from "./scheduleSlots";
import type { Appointment } from "./types";

type AppointmentDetailDrawerProps = {
  appointment: Appointment | null;
  doctor: Doctor | undefined;
  date: Date;
  onClose: () => void;
  onChangeStatus: (id: string, next: AppointmentStatus) => void;
  onRequestCancel: (appointment: Appointment) => void;
};

// Label + icon for the action that *moves an appointment into* each status.
// `as const` keeps the keys as literals so the typed `t()` accepts them.
const ACTION_LABEL = {
  booked: "appointments.detail.actions.reinstate",
  arrived: "appointments.detail.actions.checkIn",
  in_consult: "appointments.detail.actions.startConsult",
  completed: "appointments.detail.actions.complete",
  no_show: "appointments.detail.actions.markNoShow",
} as const satisfies Record<AppointmentStatus, string>;

const ACTION_ICON: Record<AppointmentStatus, LucideIcon> = {
  booked: RotateCcw,
  arrived: UserCheck,
  in_consult: Stethoscope,
  completed: CheckCircle2,
  no_show: UserX,
};

export function AppointmentDetailDrawer({
  appointment,
  doctor,
  date,
  onClose,
  onChangeStatus,
  onRequestCancel,
}: AppointmentDetailDrawerProps) {
  const { t } = useTranslation();

  // The first transition is the forward/primary action; the rest are secondary.
  const transitions = appointment
    ? APPOINTMENT_TRANSITIONS[appointment.status]
    : [];
  const [primary, ...secondaries] = transitions;

  function renderActionButton(target: AppointmentStatus, isPrimary: boolean) {
    const Icon = ACTION_ICON[target];
    return (
      <Button
        key={target}
        variant={isPrimary ? "primary" : "secondary"}
        leadingIcon={<Icon className="h-[var(--icon)] w-[var(--icon)]" />}
        onClick={() => appointment && onChangeStatus(appointment.id, target)}
      >
        {t(ACTION_LABEL[target])}
      </Button>
    );
  }

  return (
    <Drawer
      open={appointment != null}
      onOpenChange={(open) => !open && onClose()}
      size="md"
      title={t("appointments.detail.title")}
      description={appointment?.patientName}
      footer={
        appointment && (
          <>
            <Button variant="ghost" onClick={onClose}>
              {t("appointments.detail.actions.close")}
            </Button>
            {canCancel(appointment.status) && (
              <Button
                variant="danger"
                leadingIcon={<Ban className="h-[var(--icon)] w-[var(--icon)]" />}
                onClick={() => onRequestCancel(appointment)}
              >
                {t("appointments.detail.actions.cancel")}
              </Button>
            )}
            {secondaries.map((target) => renderActionButton(target, false))}
            {primary && renderActionButton(primary, true)}
          </>
        )
      }
    >
      {appointment && (
        <div className="flex flex-col gap-[var(--space-field)]">
          <div>
            <AppointmentStatusBadge status={appointment.status} />
          </div>

          <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
            <Detail
              label={t("appointments.detail.patient")}
              value={appointment.patientName}
            />
            <Detail
              label={t("appointments.detail.token")}
              value={String(appointment.token)}
              numeric
            />
            <Detail
              label={t("appointments.detail.uhid")}
              value={
                appointment.patientMrn ?? (
                  <span className="text-[var(--color-text-muted)]">
                    {t("appointments.detail.noMrn")}
                  </span>
                )
              }
              numeric={appointment.patientMrn != null}
            />
            <Detail
              label={t("appointments.detail.mobile")}
              value={formatIndianMobile(appointment.patientMobile)}
              numeric
            />
            <Detail
              label={t("appointments.detail.doctor")}
              value={doctor?.name ?? "—"}
            />
            <Detail
              label={t("appointments.detail.department")}
              value={
                doctor
                  ? t(`registration.options.department.${doctor.department}`)
                  : "—"
              }
            />
            <Detail
              label={t("appointments.detail.date")}
              value={formatIndianDate(date)}
              numeric
            />
            <Detail
              label={t("appointments.detail.time")}
              value={slotRangeLabel(appointment.slot)}
              numeric
            />
            <Detail
              label={t("appointments.detail.visitType")}
              value={t(`registration.options.visitType.${appointment.visitType}`)}
            />
          </dl>

          {appointment.note && (
            <div className="flex flex-col gap-1 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] p-3">
              <dt className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                {t("appointments.detail.note")}
              </dt>
              <dd className="text-[length:var(--font-size-sm)] text-[var(--color-text)]">
                {appointment.note}
              </dd>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}

function Detail({
  label,
  value,
  numeric,
}: {
  label: ReactNode;
  value: ReactNode;
  numeric?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
        {label}
      </dt>
      <dd
        className={
          "text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]" +
          (numeric ? " tabular-nums" : "")
        }
      >
        {value}
      </dd>
    </div>
  );
}
