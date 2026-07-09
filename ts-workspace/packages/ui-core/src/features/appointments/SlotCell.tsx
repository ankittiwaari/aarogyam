import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";
import { APPOINTMENT_STATUS_META } from "./appointmentStatus";
import { slotRangeLabel } from "./scheduleSlots";
import type { CellState } from "./types";

type SlotCellProps = {
  state: CellState;
  slot: string;
  doctorName: string;
  onBook: () => void;
  onView: (appointmentId: string) => void;
};

// Diagonal hatch for non-bookable cells (lunch / doctor off). Built from tokens
// so it tracks the theme; the meaning is always carried by the text too.
const HATCH: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(135deg, var(--color-surface-2) 0, var(--color-surface-2) 6px, var(--color-bg) 6px, var(--color-bg) 12px)",
};

export function SlotCell({
  state,
  slot,
  doctorName,
  onBook,
  onView,
}: SlotCellProps) {
  const { t } = useTranslation();

  if (state.kind === "lunch" || state.kind === "off") {
    const label =
      state.kind === "lunch"
        ? t("appointments.grid.lunch")
        : t(`appointments.reason.${state.reason}`);
    return (
      <div
        style={HATCH}
        className="flex h-full min-h-[var(--row-h)] items-center justify-center px-1 text-center"
      >
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
          {label}
        </span>
      </div>
    );
  }

  if (state.kind === "open") {
    return (
      <button
        type="button"
        onClick={onBook}
        aria-label={t("appointments.grid.bookAria", {
          slot: slotRangeLabel(slot),
          doctor: doctorName,
        })}
        className={cn(
          "group flex h-full min-h-[var(--row-h)] w-full items-center justify-center gap-1 rounded-[var(--radius-sm)]",
          "text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]",
          "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
          "hover:bg-[var(--color-primary-subtle)] hover:text-[var(--color-primary)]",
          "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
        )}
      >
        <Plus aria-hidden className="h-4 w-4 opacity-40 group-hover:opacity-100" />
        <span className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
          {t("appointments.grid.book")}
        </span>
      </button>
    );
  }

  // kind === "appointment"
  const appt = state.appointment;
  const accent = APPOINTMENT_STATUS_META[appt.status].fg;
  return (
    <button
      type="button"
      onClick={() => onView(appt.id)}
      aria-label={t("appointments.grid.viewAppointment", {
        name: appt.patientName,
        slot: slotRangeLabel(slot),
      })}
      style={{ borderLeftColor: accent }}
      className={cn(
        "flex h-full min-h-[var(--row-h)] w-full flex-col gap-0.5 rounded-[var(--radius-sm)] border-l-2 p-1.5 text-left",
        "bg-[var(--color-surface)]",
        "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
        "hover:bg-[var(--color-surface-2)]",
        "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
      )}
    >
      {/* Patient name is identity — never truncated (§6); wrap instead. */}
      <span className="font-[var(--fw-medium)] leading-[var(--lh-tight)] text-[var(--color-text)] break-words">
        {appt.patientName}
      </span>
      <span className="text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-muted)]">
        {t("appointments.grid.token", { token: appt.token })}
      </span>
      <AppointmentStatusBadge status={appt.status} />
    </button>
  );
}
