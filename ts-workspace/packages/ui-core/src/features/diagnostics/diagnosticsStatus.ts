import type { StatusKind } from "../../components/ui/StatusPill";
import type { ResultFlag } from "./panels";
import type { LabSample, LabStatus, RadiologyStatus } from "./types";

// Each clinical status maps to a StatusPill kind (icon + colour + text — never
// colour alone) plus its i18n label key.

type StatusMeta<K extends string> = {
  kind: StatusKind;
  labelKey: `diagnostics.${K}`;
};

export const LAB_STATUS_META = {
  PENDING_COLLECTION: { kind: "pending", labelKey: "diagnostics.lab.status.PENDING_COLLECTION" },
  PENDING_RESULT: { kind: "caution", labelKey: "diagnostics.lab.status.PENDING_RESULT" },
  TO_VERIFY: { kind: "caution", labelKey: "diagnostics.lab.status.TO_VERIFY" },
  COMPLETED: { kind: "stable", labelKey: "diagnostics.lab.status.COMPLETED" },
} as const satisfies Record<LabStatus, StatusMeta<`lab.status.${LabStatus}`>>;

export const RADIOLOGY_STATUS_META = {
  SCHEDULED: { kind: "pending", labelKey: "diagnostics.radiology.status.SCHEDULED" },
  REPORTING: { kind: "caution", labelKey: "diagnostics.radiology.status.REPORTING" },
  SIGNED_OFF: { kind: "stable", labelKey: "diagnostics.radiology.status.SIGNED_OFF" },
} as const satisfies Record<RadiologyStatus, StatusMeta<`radiology.status.${RadiologyStatus}`>>;

// An out-of-range result reads as critical (icon + red) so it can never be
// missed; in-range reads as stable.
export function flagStatusKind(flag: ResultFlag): StatusKind {
  return flag === "normal" ? "stable" : "critical";
}

export const FLAG_LABEL_KEY = {
  low: "diagnostics.lab.flag.low",
  high: "diagnostics.lab.flag.high",
  normal: "diagnostics.lab.flag.normal",
} as const satisfies Record<ResultFlag, `diagnostics.lab.flag.${ResultFlag}`>;

// Deterministic, scannable-looking barcode value generated at collection time.
// Shape: LB-<6-digit mrn tail>-<2-digit panel tag>.
export function generateBarcode(sample: LabSample): string {
  const mrnTail = sample.mrn.replace(/\D/g, "").slice(-6).padStart(6, "0");
  const tag = sample.panelId.slice(0, 2).toUpperCase();
  return `LB-${mrnTail}-${tag}`;
}
