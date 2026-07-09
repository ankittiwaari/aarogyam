import { Plus } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { cn } from "../../lib/cn";
import type { Doctor } from "../../lib/clinic";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";
import { APPOINTMENT_STATUS_META } from "./appointmentStatus";
import { resolveCellState } from "./cellState";
import { TIME_SLOTS, isLunchSlot, slotRangeLabel } from "./scheduleSlots";
import type {
  Appointment,
  AvailabilityReason,
  CellState,
  DoctorDayOff,
} from "./types";

type DoctorDayListProps = {
  doctor: Doctor;
  appointments: Appointment[]; // already scoped to the selected day (all doctors)
  dayOffs: DoctorDayOff[];
  currentSlot: string | null; // set only when the board shows today
  onBook: (doctor: Doctor, slot: string) => void;
  onViewAppointment: (appointmentId: string) => void;
};

// Diagonal hatch for non-bookable rows (lunch / off) — meaning is always also
// carried by the text.
const HATCH: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(135deg, var(--color-surface-2) 0, var(--color-surface-2) 6px, var(--color-bg) 6px, var(--color-bg) 12px)",
};

// A single doctor's whole day as a chronological agenda — the read-one-column
// counterpart to the cross-doctor board. Same slot resolution, same overlays.
export function DoctorDayList({
  doctor,
  appointments,
  dayOffs,
  currentSlot,
  onBook,
  onViewAppointment,
}: DoctorDayListProps) {
  const { t } = useTranslation();

  const apptBySlot = useMemo(() => {
    const map = new Map<string, Appointment>();
    for (const a of appointments) {
      if (a.doctorId === doctor.id) map.set(a.slot, a);
    }
    return map;
  }, [appointments, doctor.id]);

  const offBySlot = useMemo(() => {
    const map = new Map<string, AvailabilityReason>();
    for (const off of dayOffs) {
      if (off.doctorId !== doctor.id) continue;
      for (const s of off.slots) map.set(s, off.reason);
    }
    return map;
  }, [dayOffs, doctor.id]);

  const bookable = TIME_SLOTS.filter((s) => !isLunchSlot(s));
  const bookedCount = bookable.filter((s) => apptBySlot.has(s)).length;
  const openCount = bookable.filter(
    (s) => !apptBySlot.has(s) && !offBySlot.has(s),
  ).length;

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-[var(--color-border)] pb-3">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
            {doctor.name}
          </span>
          <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
            {t(`registration.options.department.${doctor.department}`)}
          </span>
        </div>
        <span className="text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text-secondary)]">
          {t("appointments.toolbar.summary", {
            booked: bookedCount,
            open: openCount,
          })}
        </span>
      </div>

      <ol className="flex flex-col gap-1">
        {TIME_SLOTS.map((slot) => (
          <DayRow
            key={slot}
            slot={slot}
            state={resolveCellState(slot, apptBySlot.get(slot), offBySlot.get(slot))}
            isNow={slot === currentSlot}
            doctorName={doctor.name}
            onBook={() => onBook(doctor, slot)}
            onView={onViewAppointment}
          />
        ))}
      </ol>
    </Card>
  );
}

function DayRow({
  slot,
  state,
  isNow,
  doctorName,
  onBook,
  onView,
}: {
  slot: string;
  state: CellState;
  isNow: boolean;
  doctorName: string;
  onBook: () => void;
  onView: (id: string) => void;
}) {
  const { t } = useTranslation();

  return (
    <li
      className={cn(
        "flex items-stretch gap-3 rounded-[var(--radius-md)]",
        isNow && "bg-[var(--color-primary-subtle)]/40",
      )}
    >
      <div className="w-14 shrink-0 py-2 text-right">
        <span
          className={cn(
            "block text-[length:var(--font-size-sm)] font-[var(--fw-medium)] tabular-nums",
            isNow ? "text-[var(--color-primary)]" : "text-[var(--color-text-secondary)]",
          )}
        >
          {slot}
        </span>
        {isNow && (
          <span className="block text-[length:10px] font-[var(--fw-semibold)] uppercase tracking-wide text-[var(--color-primary)]">
            {t("appointments.grid.now")}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 py-1">
        <DayRowContent
          state={state}
          slot={slot}
          doctorName={doctorName}
          onBook={onBook}
          onView={onView}
        />
      </div>
    </li>
  );
}

function DayRowContent({
  state,
  slot,
  doctorName,
  onBook,
  onView,
}: {
  state: CellState;
  slot: string;
  doctorName: string;
  onBook: () => void;
  onView: (id: string) => void;
}) {
  const { t } = useTranslation();

  if (state.kind === "lunch" || state.kind === "off") {
    const label =
      state.kind === "lunch"
        ? t("appointments.grid.lunch")
        : t(`appointments.reason.${state.reason}`);
    return (
      <div
        style={HATCH}
        className="flex items-center rounded-[var(--radius-md)] px-3 py-2 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]"
      >
        {label}
      </div>
    );
  }

  if (state.kind === "open") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] px-3 py-1.5">
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
          {t("appointments.legend.open")}
        </span>
        <Button
          variant="secondary"
          size="sm"
          leadingIcon={<Plus className="h-[var(--icon)] w-[var(--icon)]" />}
          onClick={onBook}
          aria-label={t("appointments.grid.bookAria", {
            slot: slotRangeLabel(slot),
            doctor: doctorName,
          })}
        >
          {t("appointments.grid.book")}
        </Button>
      </div>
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
        "flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] border border-l-2 border-[var(--color-border)] px-3 py-2 text-left",
        "bg-[var(--color-surface)]",
        "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
        "hover:bg-[var(--color-surface-2)]",
        "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
      )}
    >
      <div className="min-w-0">
        {/* Patient name is identity — never truncated (§6); wrap instead. */}
        <span className="block font-[var(--fw-medium)] leading-[var(--lh-tight)] text-[var(--color-text)] break-words">
          {appt.patientName}
        </span>
        <span className="block text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-muted)]">
          {t("appointments.grid.token", { token: appt.token })} ·{" "}
          {t(`registration.options.visitType.${appt.visitType}`)}
        </span>
      </div>
      <AppointmentStatusBadge status={appt.status} />
    </button>
  );
}
