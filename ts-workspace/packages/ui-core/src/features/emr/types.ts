// Domain types for the EMR doctor's chart. Scoped to this feature. Patient
// identity here is the clinical encounter view (who am I treating, what are the
// safety flags) — distinct from the registration / IPD records elsewhere.

import type { BannerSex } from "../../components/patterns/PatientBanner";
import type { VitalsReading } from "../../lib/vitals";
import type { RxFrequency, RxRoute } from "./catalog";

export type EncounterType = "OPD" | "IPD";

export type AllergySeverity = "mild" | "moderate" | "severe";

export interface Allergy {
  substance: string;
  reaction?: string;
  severity?: AllergySeverity;
}

export type ChartAlertKind =
  | "isolation"
  | "fall_risk"
  | "dnr"
  | "infection"
  | "other";

export interface ChartAlert {
  kind: ChartAlertKind;
  label: string;
}

export interface ChartPatient {
  id: string;
  name: string;
  honorific?: string;
  sex: BannerSex;
  ageDisplay: string; // "34Y"
  dob?: string; // dd/MM/yyyy
  uhid: string;
  abha?: string;
  ward?: string;
  bed?: string;
  encounterType: EncounterType;
  encounterId: string;
  attendingDoctor: string;
  chiefComplaint: string;
  // "unknown" → allergies not yet recorded (shown explicitly, never as "none").
  allergies: Allergy[] | "unknown";
  alerts: ChartAlert[];
}

// ---- Problem list ----
export type ProblemStatus = "active" | "chronic" | "resolved";

export interface Problem {
  id: string;
  code: string; // ICD-10
  name: string;
  status: ProblemStatus;
  isPrimary: boolean;
  onsetDate?: string; // dd/MM/yyyy
  note?: string;
  recordedBy: string;
  recordedAt: string; // ISO
}

// ---- Orders ----
export type OrderCategory =
  | "lab"
  | "radiology"
  | "procedure"
  | "nursing"
  | "diet";
export type OrderPriority = "routine" | "urgent" | "stat";
export type OrderStatus =
  | "active"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface Order {
  id: string;
  category: OrderCategory;
  code?: string;
  name: string;
  priority: OrderPriority;
  status: OrderStatus;
  instructions?: string;
  scheduledFor?: string; // free text / "Now"
  orderedBy: string;
  orderedAt: string; // ISO
  cancelReason?: string;
}

// ---- Prescriptions ----
export type PrescriptionStatus = "active" | "stopped" | "completed";

export interface Prescription {
  id: string;
  drugName: string;
  strength?: string; // "500 mg"
  form?: string; // tablet / syrup / injection
  route: RxRoute; // route code (PO, IV…)
  dose: string; // "1 tab", "10 mL"
  frequency: RxFrequency; // frequency code (OD, BD, TDS…)
  duration: string; // "5 days"
  quantity?: string; // dispense qty
  instructions?: string;
  status: PrescriptionStatus;
  prescribedBy: string;
  prescribedAt: string; // ISO
  stopReason?: string;
}

// ---- Clinical notes (SOAP) ----
export type NoteStatus = "draft" | "signed";

export interface ClinicalNote {
  id: string;
  templateId: string;
  title: string;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  status: NoteStatus;
  authorName: string;
  updatedAt: string; // ISO
  signedAt?: string; // ISO
}

export interface ChartData {
  patient: ChartPatient;
  vitals: VitalsReading[]; // newest last
  problems: Problem[];
  orders: Order[];
  prescriptions: Prescription[];
  notes: ClinicalNote[];
}
