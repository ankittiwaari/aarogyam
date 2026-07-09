// Appointment lifecycle: status values, their presentation (icon + colour +
// label, never colour alone — §6/§10), and the allowed forward transitions the
// detail view offers. Colours come from tokens only.

import {
  CheckCircle2,
  Clock,
  Stethoscope,
  UserCheck,
  UserX,
  type LucideIcon,
} from "lucide-react";

export const APPOINTMENT_STATUSES = [
  "booked",
  "arrived",
  "in_consult",
  "completed",
  "no_show",
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

type StatusMeta = {
  icon: LucideIcon;
  fg: string;
  bg: string;
  labelKey: string;
  // `in_consult` reads as the live, active row, so it gets a solid fill to stand
  // apart from the (blue) booked pill.
  solid?: boolean;
};

export const APPOINTMENT_STATUS_META = {
  booked: {
    icon: Clock,
    fg: "var(--color-pending)",
    bg: "var(--color-info-subtle)",
    labelKey: "appointments.status.booked",
  },
  arrived: {
    icon: UserCheck,
    fg: "var(--color-caution)",
    bg: "var(--color-warning-subtle)",
    labelKey: "appointments.status.arrived",
  },
  in_consult: {
    icon: Stethoscope,
    fg: "var(--color-on-primary)",
    bg: "var(--color-primary)",
    labelKey: "appointments.status.inConsult",
    solid: true,
  },
  completed: {
    icon: CheckCircle2,
    fg: "var(--color-stable)",
    bg: "var(--color-success-subtle)",
    labelKey: "appointments.status.completed",
  },
  no_show: {
    icon: UserX,
    fg: "var(--color-neutral)",
    bg: "var(--color-surface-2)",
    labelKey: "appointments.status.noShow",
  },
} as const satisfies Record<AppointmentStatus, StatusMeta>;

// Forward transitions the detail view exposes as action buttons. Cancellation is
// handled separately (destructive confirm), so it is not listed here.
export const APPOINTMENT_TRANSITIONS: Record<
  AppointmentStatus,
  AppointmentStatus[]
> = {
  booked: ["arrived", "no_show"],
  arrived: ["in_consult", "no_show"],
  in_consult: ["completed"],
  completed: [],
  no_show: ["booked"], // reinstate a no-show that turned up late
};

// A slot is reusable (the patient is no longer expected) only once the
// appointment is completed or marked no-show — those keep the cell occupied for
// the record but should not block re-reading the board. Cancelling removes the
// appointment entirely and frees the slot.
export function isClosedStatus(status: AppointmentStatus): boolean {
  return status === "completed" || status === "no_show";
}

// Cancelling is only meaningful while the visit is still pending.
export function canCancel(status: AppointmentStatus): boolean {
  return status === "booked" || status === "arrived";
}
