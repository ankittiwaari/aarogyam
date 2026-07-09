// Domain types for the IPD Nursing Station. Scoped to this feature; the wider
// app's Patient (lib/ipd, registration) are different records — this one carries
// the bedside clinical signals a nurse needs at a glance.

export type AlertType = "STAT_ORDER" | "CRITICAL_VITAL" | "ABNORMAL_LAB";

export interface Alert {
  type: AlertType;
  message: string;
}

export interface Patient {
  id: string;
  name: string;
  mrn: string;
  bed: string;
  newsScore: number;
  alerts: Alert[];
}

export type MedicationStatus =
  | "PENDING"
  | "ADMINISTERED"
  | "REFUSED"
  | "HELD";

export interface MedicationSchedule {
  id: string;
  patientId: string;
  drugName: string;
  dosage: string;
  route: string;
  scheduledTime: string; // "HH:mm", one of TIME_SLOTS
  status: MedicationStatus;
  reason?: string; // captured for REFUSED / HELD
}

export interface VitalsLog {
  patientId: string;
  temp: string;
  bpSystolic: string;
  bpDiastolic: string;
  heartRate: string;
  spo2: string;
}

export interface HandoverIncident {
  id: string;
  patientName: string;
  mrn: string;
  detail: string;
  time: string;
}

export interface HandoverLab {
  id: string;
  patientName: string;
  mrn: string;
  test: string;
  orderedAt: string;
}

export interface HandoverAdmission {
  id: string;
  patientName: string;
  mrn: string;
  reason: string;
}

export interface HandoverDischarge {
  id: string;
  patientName: string;
  mrn: string;
  note: string;
}
