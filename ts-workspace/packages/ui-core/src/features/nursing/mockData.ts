// Mock state for the Nursing Station. Replace each factory with a TanStack Query
// hook once the ward API exists; the shapes are the consumer contract.

import type {
  HandoverAdmission,
  HandoverDischarge,
  HandoverIncident,
  HandoverLab,
  MedicationSchedule,
  Patient,
  VitalsLog,
} from "./types";

// X-axis of the eMAR. CURRENT_SLOT_INDEX marks "now" so slots before it read as
// past (and overdue if still PENDING) and after it as future.
export const TIME_SLOTS = ["08:00", "12:00", "16:00", "20:00"] as const;
export const CURRENT_SLOT_INDEX = 1; // 12:00 window is current

export type SlotPosition = "past" | "current" | "future";

export function slotPosition(slot: string): SlotPosition {
  const idx = TIME_SLOTS.indexOf(slot as (typeof TIME_SLOTS)[number]);
  if (idx < CURRENT_SLOT_INDEX) return "past";
  if (idx === CURRENT_SLOT_INDEX) return "current";
  return "future";
}

export function makeMockPatients(): Patient[] {
  return [
    {
      id: "pt_1",
      name: "Geeta Rao",
      mrn: "MRN-50200",
      bed: "201 · ICU-1",
      newsScore: 8,
      alerts: [
        { type: "CRITICAL_VITAL", message: "SpO2 88% on room air" },
        { type: "STAT_ORDER", message: "STAT ABG ordered" },
      ],
    },
    {
      id: "pt_2",
      name: "Harish Gupta",
      mrn: "MRN-50201",
      bed: "201 · ICU-2",
      newsScore: 6,
      alerts: [{ type: "ABNORMAL_LAB", message: "Potassium 6.1 mmol/L" }],
    },
    {
      id: "pt_3",
      name: "Anita Sharma",
      mrn: "MRN-50421",
      bed: "104 · D1",
      newsScore: 3,
      alerts: [],
    },
    {
      id: "pt_4",
      name: "Mohammed Ali",
      mrn: "MRN-50182",
      bed: "102 · B2",
      newsScore: 2,
      alerts: [{ type: "ABNORMAL_LAB", message: "INR 3.4" }],
    },
    {
      id: "pt_5",
      name: "Lata Iyer",
      mrn: "MRN-50181",
      bed: "101 · A3",
      newsScore: 1,
      alerts: [],
    },
  ];
}

export function makeMockMedications(): MedicationSchedule[] {
  return [
    // Geeta Rao — ICU, multiple drugs
    {
      id: "med_1",
      patientId: "pt_1",
      drugName: "Piperacillin-Tazobactam",
      dosage: "4.5 g",
      route: "IV",
      scheduledTime: "08:00",
      status: "ADMINISTERED",
    },
    {
      id: "med_2",
      patientId: "pt_1",
      drugName: "Noradrenaline",
      dosage: "8 mcg/min",
      route: "IV infusion",
      scheduledTime: "12:00",
      status: "PENDING",
    },
    {
      id: "med_3",
      patientId: "pt_1",
      drugName: "Pantoprazole",
      dosage: "40 mg",
      route: "IV",
      scheduledTime: "20:00",
      status: "PENDING",
    },
    // Harish Gupta
    {
      id: "med_4",
      patientId: "pt_2",
      drugName: "Insulin (Regular)",
      dosage: "6 units",
      route: "SC",
      scheduledTime: "08:00",
      status: "PENDING", // past + pending → overdue
    },
    {
      id: "med_5",
      patientId: "pt_2",
      drugName: "Aspirin",
      dosage: "75 mg",
      route: "PO",
      scheduledTime: "16:00",
      status: "PENDING",
    },
    // Anita Sharma
    {
      id: "med_6",
      patientId: "pt_3",
      drugName: "Paracetamol",
      dosage: "1 g",
      route: "PO",
      scheduledTime: "12:00",
      status: "PENDING",
    },
    {
      id: "med_7",
      patientId: "pt_3",
      drugName: "Enoxaparin",
      dosage: "40 mg",
      route: "SC",
      scheduledTime: "20:00",
      status: "PENDING",
    },
    // Mohammed Ali
    {
      id: "med_8",
      patientId: "pt_4",
      drugName: "Warfarin",
      dosage: "5 mg",
      route: "PO",
      scheduledTime: "16:00",
      status: "HELD",
      reason: "INR above range",
    },
    // Lata Iyer
    {
      id: "med_9",
      patientId: "pt_5",
      drugName: "Amlodipine",
      dosage: "5 mg",
      route: "PO",
      scheduledTime: "08:00",
      status: "REFUSED",
      reason: "Patient declined",
    },
    {
      id: "med_10",
      patientId: "pt_5",
      drugName: "Atorvastatin",
      dosage: "20 mg",
      route: "PO",
      scheduledTime: "20:00",
      status: "PENDING",
    },
  ];
}

export function makeMockVitals(): VitalsLog[] {
  return [
    { patientId: "pt_1", temp: "38.4", bpSystolic: "92", bpDiastolic: "58", heartRate: "118", spo2: "88" },
    { patientId: "pt_2", temp: "37.1", bpSystolic: "138", bpDiastolic: "86", heartRate: "92", spo2: "96" },
    { patientId: "pt_3", temp: "36.8", bpSystolic: "118", bpDiastolic: "76", heartRate: "78", spo2: "99" },
    { patientId: "pt_4", temp: "37.0", bpSystolic: "126", bpDiastolic: "80", heartRate: "84", spo2: "97" },
    { patientId: "pt_5", temp: "36.6", bpSystolic: "122", bpDiastolic: "78", heartRate: "72", spo2: "98" },
  ];
}

export function makeMockIncidents(): HandoverIncident[] {
  return [
    {
      id: "inc_1",
      patientName: "Geeta Rao",
      mrn: "MRN-50200",
      detail: "Desaturation to 84%, escalated to ICU consultant, started on BiPAP.",
      time: "03:20",
    },
    {
      id: "inc_2",
      patientName: "Harish Gupta",
      mrn: "MRN-50201",
      detail: "Hyperkalaemia (K+ 6.1), insulin-dextrose protocol given.",
      time: "05:45",
    },
    {
      id: "inc_3",
      patientName: "Anita Sharma",
      mrn: "MRN-50421",
      detail: "Fall from bed, no injury, neuro obs commenced hourly.",
      time: "06:10",
    },
  ];
}

export function makeMockPendingLabs(): HandoverLab[] {
  return [
    { id: "lab_1", patientName: "Geeta Rao", mrn: "MRN-50200", test: "Arterial blood gas (STAT)", orderedAt: "07:05" },
    { id: "lab_2", patientName: "Harish Gupta", mrn: "MRN-50201", test: "Repeat serum potassium", orderedAt: "06:30" },
    { id: "lab_3", patientName: "Mohammed Ali", mrn: "MRN-50182", test: "PT / INR", orderedAt: "06:50" },
    { id: "lab_4", patientName: "Geeta Rao", mrn: "MRN-50200", test: "Blood culture x2", orderedAt: "04:15" },
  ];
}

export function makeMockAdmissions(): HandoverAdmission[] {
  return [
    { id: "adm_1", patientName: "Fatima Begum", mrn: "MRN-50423", reason: "Diabetic ketoacidosis — needs triage" },
    { id: "adm_2", patientName: "Vikram Patel", mrn: "MRN-50424", reason: "Acute appendicitis — pre-op workup" },
  ];
}

export function makeMockDischarges(): HandoverDischarge[] {
  return [
    { id: "dis_1", patientName: "Lata Iyer", mrn: "MRN-50181", note: "Awaiting pharmacy + transport" },
    { id: "dis_2", patientName: "Mohammed Ali", mrn: "MRN-50182", note: "Pending INR result before discharge" },
  ];
}
