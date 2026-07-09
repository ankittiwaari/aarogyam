import type { DischargeStatus } from "./types";

export type StatusMeta = {
  status: DischargeStatus;
  labelKey:
    | "discharge.status.pendingMedical"
    | "discharge.status.pendingPharmacy"
    | "discharge.status.pendingBilling"
    | "discharge.status.ready";
  // Header background + accent come from tokens. Billing maps to a neutral/slate
  // token rather than purple (§3 "never purple").
  headerBg: string;
  accent: string;
};

export const STATUS_ORDER: DischargeStatus[] = [
  "PENDING_MEDICAL",
  "PENDING_PHARMACY",
  "PENDING_BILLING",
  "READY",
];

export const STATUS_META: Record<DischargeStatus, StatusMeta> = {
  PENDING_MEDICAL: {
    status: "PENDING_MEDICAL",
    labelKey: "discharge.status.pendingMedical",
    headerBg: "var(--color-info-subtle)",
    accent: "var(--color-info)",
  },
  PENDING_PHARMACY: {
    status: "PENDING_PHARMACY",
    labelKey: "discharge.status.pendingPharmacy",
    headerBg: "var(--color-warning-subtle)",
    accent: "var(--color-warning)",
  },
  PENDING_BILLING: {
    status: "PENDING_BILLING",
    labelKey: "discharge.status.pendingBilling",
    headerBg: "var(--color-surface-2)",
    accent: "var(--color-neutral)",
  },
  READY: {
    status: "READY",
    labelKey: "discharge.status.ready",
    headerBg: "var(--color-success-subtle)",
    accent: "var(--color-success)",
  },
};
