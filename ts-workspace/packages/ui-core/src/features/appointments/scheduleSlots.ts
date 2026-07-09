// Time-axis model for the OPD scheduler. The clinic day is a fixed grid of
// fixed-length slots; LUNCH_SLOTS are a clinic-wide break (blocked for every
// doctor). Replace the constants with per-clinic config once the scheduling API
// exists — the shapes here are the consumer contract.

const PAD = (n: number) => n.toString().padStart(2, "0");

export const SLOT_MINUTES = 30;
export const CLINIC_OPEN = "09:00";
export const SLOT_COUNT = 16; // 09:00 … 16:30 inclusive

// Clinic-wide lunch break. Rendered as a blocked column for all doctors.
export const LUNCH_SLOTS = ["13:00", "13:30"] as const;

export function slotToMinutes(slot: string): number {
  const [h, m] = slot.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToSlot(min: number): string {
  return `${PAD(Math.floor(min / 60))}:${PAD(min % 60)}`;
}

const OPEN_MIN = slotToMinutes(CLINIC_OPEN);

// The ordered X-axis of the board.
export const TIME_SLOTS: string[] = Array.from({ length: SLOT_COUNT }, (_, i) =>
  minutesToSlot(OPEN_MIN + i * SLOT_MINUTES),
);

export function slotEnd(slot: string): string {
  return minutesToSlot(slotToMinutes(slot) + SLOT_MINUTES);
}

// "09:00–09:30" — full slot range for headers/detail (en-dash, 24h per §11).
export function slotRangeLabel(slot: string): string {
  return `${slot}–${slotEnd(slot)}`;
}

export function isLunchSlot(slot: string): boolean {
  return (LUNCH_SLOTS as readonly string[]).includes(slot);
}

// The slot whose [start, start+SLOT_MINUTES) window contains `now`, else null
// (clinic closed / before opening). Callers pass this only when viewing today so
// the "now" marker never appears on a past/future day.
export function currentSlot(now: Date = new Date()): string | null {
  const mins = now.getHours() * 60 + now.getMinutes();
  for (const slot of TIME_SLOTS) {
    const start = slotToMinutes(slot);
    if (mins >= start && mins < start + SLOT_MINUTES) return slot;
  }
  return null;
}

// ---- Day helpers (the board is scoped to one calendar day) ----

export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// yyyy-MM-dd — stable machine key used to bucket appointments by day.
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${PAD(d.getMonth() + 1)}-${PAD(d.getDate())}`;
}
