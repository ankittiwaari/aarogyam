import type { VisitType } from "../../lib/clinic";
import type { AppointmentStatus } from "./appointmentStatus";

// One booked OPD slot. `patientMrn` is null for a not-yet-registered patient
// (walk-in booked by mobile only); the mobile number is the fallback locator.
export type Appointment = {
  id: string;
  date: string; // yyyy-MM-dd — the clinic day this slot belongs to
  doctorId: string;
  slot: string; // "HH:mm" start, must be one of TIME_SLOTS
  token: number; // per-doctor queue token for the day
  patientName: string;
  patientMrn: string | null;
  patientMobile: string; // normalized 10-digit
  visitType: VisitType;
  status: AppointmentStatus;
  note: string | null;
};

// Why a doctor is off for a set of slots (half-day, theatre, rounds, leave).
// Display labels live under appointments.reason.* in i18n.
export type AvailabilityReason = "ot" | "rounds" | "half_day" | "leave";

// Slots a doctor is NOT bookable on a given day (beyond the clinic-wide lunch).
export type DoctorDayOff = {
  doctorId: string;
  reason: AvailabilityReason;
  slots: string[];
};

// What a single (doctor, slot) cell resolves to once appointments + availability
// are layered over the time grid.
export type CellState =
  | { kind: "appointment"; appointment: Appointment }
  | { kind: "open" }
  | { kind: "lunch" }
  | { kind: "off"; reason: AvailabilityReason };
