import { isLunchSlot } from "./scheduleSlots";
import type { Appointment, AvailabilityReason, CellState } from "./types";

// Layer appointments + availability over the time grid to decide what a single
// (doctor, slot) shows. Shared by the board grid and the doctor day list so both
// views resolve a slot identically. Precedence: clinic-wide lunch → a booked
// appointment → a doctor's off block → an open, bookable slot.
export function resolveCellState(
  slot: string,
  appointment: Appointment | undefined,
  offReason: AvailabilityReason | undefined,
): CellState {
  if (isLunchSlot(slot)) return { kind: "lunch" };
  if (appointment) return { kind: "appointment", appointment };
  if (offReason) return { kind: "off", reason: offReason };
  return { kind: "open" };
}
