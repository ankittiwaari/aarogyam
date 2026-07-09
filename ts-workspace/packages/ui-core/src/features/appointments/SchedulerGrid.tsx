import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import type { Doctor } from "../../lib/clinic";
import { resolveCellState } from "./cellState";
import { SlotCell } from "./SlotCell";
import { TIME_SLOTS, isLunchSlot } from "./scheduleSlots";
import type { Appointment, CellState, DoctorDayOff } from "./types";

type SchedulerGridProps = {
  doctors: Doctor[];
  appointments: Appointment[]; // already scoped to the selected day
  dayOffs: DoctorDayOff[];
  currentSlot: string | null; // set only when the board shows today
  onBook: (doctor: Doctor, slot: string) => void;
  onViewAppointment: (appointmentId: string) => void;
};

export function SchedulerGrid({
  doctors,
  appointments,
  dayOffs,
  currentSlot,
  onBook,
  onViewAppointment,
}: SchedulerGridProps) {
  const { t } = useTranslation();

  // `${doctorId}|${slot}` → appointment, for O(1) cell resolution.
  const apptByCell = useMemo(() => {
    const map = new Map<string, Appointment>();
    for (const a of appointments) map.set(`${a.doctorId}|${a.slot}`, a);
    return map;
  }, [appointments]);

  // doctorId → (slot → reason) for the off blocks.
  const offByDoctor = useMemo(() => {
    const map = new Map<string, Map<string, DoctorDayOff["reason"]>>();
    for (const off of dayOffs) {
      const slots = map.get(off.doctorId) ?? new Map();
      for (const s of off.slots) slots.set(s, off.reason);
      map.set(off.doctorId, slots);
    }
    return map;
  }, [dayOffs]);

  function cellFor(doctorId: string, slot: string): CellState {
    return resolveCellState(
      slot,
      apptByCell.get(`${doctorId}|${slot}`),
      offByDoctor.get(doctorId)?.get(slot),
    );
  }

  const bookableSlots = TIME_SLOTS.filter((s) => !isLunchSlot(s));

  return (
    <div className="overflow-auto max-h-[70vh] rounded-[var(--radius-lg)] border border-[var(--color-border)]">
      <table className="border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 top-0 z-[3] w-[200px] min-w-[200px] border-b border-r border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)]"
            >
              {t("appointments.grid.doctorColumn")}
            </th>
            {TIME_SLOTS.map((slot) => {
              const isNow = slot === currentSlot;
              return (
                <th
                  key={slot}
                  scope="col"
                  aria-current={isNow ? "time" : undefined}
                  className={cn(
                    "sticky top-0 z-[2] min-w-[132px] border-b border-l border-[var(--color-border)] px-2 py-2 text-center font-[var(--fw-semibold)] tabular-nums",
                    isNow
                      ? "bg-[var(--color-primary-subtle)] text-[var(--color-primary)]"
                      : "bg-[var(--color-surface-2)] text-[var(--color-text-secondary)]",
                  )}
                >
                  {slot}
                  {isNow && (
                    <span className="block text-[length:10px] font-[var(--fw-medium)] uppercase tracking-wide">
                      {t("appointments.grid.now")}
                    </span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {doctors.map((doctor) => {
            const offSlots = offByDoctor.get(doctor.id);
            const bookedCount = bookableSlots.reduce(
              (n, s) => n + (apptByCell.has(`${doctor.id}|${s}`) ? 1 : 0),
              0,
            );
            const fullyOff =
              offSlots != null &&
              bookableSlots.every((s) => offSlots.has(s) || isLunchSlot(s));

            return (
              <tr key={doctor.id} className="align-top">
                <th
                  scope="row"
                  className="sticky left-0 z-[1] w-[200px] min-w-[200px] border-b border-r border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-left"
                >
                  <span className="block font-[var(--fw-semibold)] leading-[var(--lh-tight)] text-[var(--color-text)]">
                    {doctor.name}
                  </span>
                  <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                    {t(`registration.options.department.${doctor.department}`)}
                  </span>
                  <span className="mt-1 block text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-secondary)]">
                    {fullyOff
                      ? t("appointments.grid.doctorOff")
                      : t("appointments.grid.doctorBooked", { count: bookedCount })}
                  </span>
                </th>
                {TIME_SLOTS.map((slot) => {
                  const isNow = slot === currentSlot;
                  return (
                    <td
                      key={slot}
                      className={cn(
                        "border-b border-l border-[var(--color-border)] p-1",
                        isNow && "bg-[var(--color-primary-subtle)]/30",
                      )}
                    >
                      <SlotCell
                        state={cellFor(doctor.id, slot)}
                        slot={slot}
                        doctorName={doctor.name}
                        onBook={() => onBook(doctor, slot)}
                        onView={onViewAppointment}
                      />
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
