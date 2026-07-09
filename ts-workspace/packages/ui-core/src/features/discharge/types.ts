// Domain types for the IPD Discharge & Financials views. Scoped to this feature.

export interface ChecklistItem {
  id: string;
  // i18n key under `discharge.checklist.*` so the task text is translatable.
  textKey: string;
  isCompleted: boolean;
}

export type DischargeStatus =
  | "PENDING_MEDICAL"
  | "PENDING_PHARMACY"
  | "PENDING_BILLING"
  | "READY";

export interface DischargePatient {
  id: string;
  name: string;
  mrn: string;
  bed: string;
  status: DischargeStatus;
  // Whether the discharge summary has been signed. A signed summary is a
  // prerequisite for final discharge (it is the document the patient leaves
  // with), tracked independently of the kanban stage because a card can be
  // dragged ahead without signing.
  summarySigned: boolean;
  checklists: ChecklistItem[];
}

export interface DischargeSummary {
  patientId: string;
  primaryDiagnosis: string;
  hospitalCourse: string;
  dischargeMeds: string[];
  followUpPlan: string;
}

// ---- Discharge history (completed discharges) ----

// How the encounter ended. Each maps to a StatusPill kind in dischargeHistory.ts
// so it is shown as colour + icon + text, never colour alone (§6/§10).
export type DischargeDisposition =
  | "ROUTINE" // recovered / planned discharge
  | "LAMA" // left / discharged against medical advice
  | "TRANSFERRED" // moved to another facility
  | "ABSCONDED" // left without intimation
  | "DECEASED"; // died in hospital

export interface DischargeRecord {
  id: string;
  name: string;
  mrn: string;
  // Age + sex accompany name + MRN for identification (§6, ≥2 identifiers). A
  // real model stores DOB + sex; the mock keeps the resolved display values.
  age: number;
  sex: "M" | "F";
  ward: string;
  bed: string;
  admittedAt: Date;
  dischargedAt: Date;
  // Discharging consultant of record.
  consultant: string;
  disposition: DischargeDisposition;
  // The signed discharge summary the patient left with.
  summary: DischargeSummary;
}

export type BillCategoryName =
  | "Room Rent"
  | "Pharmacy"
  | "Diagnostics"
  | "Doctor Fees";

export interface BillCategory {
  name: BillCategoryName;
  amount: number;
  // CSS-variable token NAME (e.g. "--color-primary"), resolved for Recharts at
  // render. Keeps chart colours inside the token system (§3).
  colorCode: string;
}

export type InsuranceStatus = "PENDING" | "APPROVED" | "EXHAUSTED";

export interface FinancialSummary {
  patientId: string;
  totalRunningBill: number;
  insuranceApprovedAmount: number;
  insuranceStatus: InsuranceStatus;
  breakdown: BillCategory[];
}
