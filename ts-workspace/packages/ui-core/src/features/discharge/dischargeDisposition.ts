import type { StatusKind } from "../../components/ui/StatusPill";
import type { DischargeDisposition } from "./types";

type DispositionMeta = {
  kind: StatusKind;
  labelKey:
    | "discharge.history.disposition.routine"
    | "discharge.history.disposition.lama"
    | "discharge.history.disposition.transferred"
    | "discharge.history.disposition.absconded"
    | "discharge.history.disposition.deceased";
};

// Order for the disposition filter: routine (most common) first, adverse
// outcomes grouped after.
export const DISPOSITION_ORDER: DischargeDisposition[] = [
  "ROUTINE",
  "LAMA",
  "TRANSFERRED",
  "ABSCONDED",
  "DECEASED",
];

// Each disposition is rendered via StatusPill, so it is always colour + icon +
// text. Deceased is critical; against-advice / absconded are caution (avoidable
// risk left the building); a clean transfer is neutral; routine recovery stable.
export const DISPOSITION_META: Record<DischargeDisposition, DispositionMeta> = {
  ROUTINE: {
    kind: "stable",
    labelKey: "discharge.history.disposition.routine",
  },
  LAMA: {
    kind: "caution",
    labelKey: "discharge.history.disposition.lama",
  },
  TRANSFERRED: {
    kind: "neutral",
    labelKey: "discharge.history.disposition.transferred",
  },
  ABSCONDED: {
    kind: "caution",
    labelKey: "discharge.history.disposition.absconded",
  },
  DECEASED: {
    kind: "critical",
    labelKey: "discharge.history.disposition.deceased",
  },
};

// Length of stay in whole calendar days (admission day → discharge day), so a
// same-day discharge reads 0 and time-of-day never skews the count.
export function lengthOfStayDays(admittedAt: Date, dischargedAt: Date): number {
  const dayStart = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round(
    (dayStart(dischargedAt) - dayStart(admittedAt)) / 86_400_000,
  );
  return Math.max(0, days);
}
