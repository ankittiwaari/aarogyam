import { SEED_CBC_REPORT, SEED_MRI_REPORT } from "./seedReports";
import type { LabSample, RadiologyTask } from "./types";

// Mock worklists. Stubbed in-memory; replace with TanStack Query against the
// LIS/RIS endpoints. Timestamps are pinned to the demo date so the schedule
// reads consistently.

const at = (h: number, m: number) => new Date(2026, 5, 20, h, m).toISOString();

export function makeMockLabSamples(): LabSample[] {
  return [
    // Awaiting collection — no barcode yet.
    {
      id: "lab_s01",
      patientId: "pat_l01",
      patientName: "Sunita Rao",
      mrn: "104830",
      panelId: "lipid",
      status: "PENDING_COLLECTION",
      barcode: "",
      orderedAt: at(8, 40),
      results: {},
    },
    {
      id: "lab_s02",
      patientId: "pat_l02",
      patientName: "Imran Sheikh",
      mrn: "104831",
      panelId: "cbc",
      status: "PENDING_COLLECTION",
      barcode: "",
      orderedAt: at(8, 45),
      results: {},
    },
    {
      id: "lab_s03",
      patientId: "pat_l03",
      patientName: "Kavya Nair",
      mrn: "104832",
      panelId: "thyroid",
      status: "PENDING_COLLECTION",
      barcode: "",
      orderedAt: at(8, 52),
      results: {},
    },
    // Collected, awaiting result entry.
    {
      id: "lab_s04",
      patientId: "pat_l04",
      patientName: "Devang Patel",
      mrn: "104833",
      panelId: "lipid",
      status: "PENDING_RESULT",
      barcode: "LB-104833-LI",
      orderedAt: at(8, 10),
      results: {},
    },
    {
      id: "lab_s05",
      patientId: "pat_l05",
      patientName: "Fatima Begum",
      mrn: "104834",
      panelId: "glucose",
      status: "PENDING_RESULT",
      barcode: "LB-104834-GL",
      orderedAt: at(8, 15),
      results: {},
    },
    {
      id: "lab_s06",
      patientId: "pat_l06",
      patientName: "Harish Gupta",
      mrn: "104835",
      panelId: "lft",
      status: "PENDING_RESULT",
      barcode: "LB-104835-LF",
      orderedAt: at(8, 20),
      results: {},
    },
    // Entered, awaiting pathologist sign-off.
    {
      id: "lab_s07",
      patientId: "pat_l07",
      patientName: "Meena Kulkarni",
      mrn: "104836",
      panelId: "lipid",
      status: "TO_VERIFY",
      barcode: "LB-104836-LI",
      orderedAt: at(7, 50),
      results: { cholesterol: 232, triglycerides: 180, hdl: 38, ldl: 150 },
    },
    {
      id: "lab_s08",
      patientId: "pat_l08",
      patientName: "Joseph Thomas",
      mrn: "104837",
      panelId: "cbc",
      status: "TO_VERIFY",
      barcode: "LB-104837-CB",
      orderedAt: at(7, 55),
      results: { hemoglobin: 14.5, rbc: 5.1, wbc: 12.8, platelets: 250, hematocrit: 45 },
    },
    {
      id: "lab_s09",
      patientId: "pat_l09",
      patientName: "Lata Menon",
      mrn: "104838",
      panelId: "glucose",
      status: "TO_VERIFY",
      barcode: "LB-104838-GL",
      orderedAt: at(8, 0),
      results: { glucoseFasting: 118 },
    },
    // Signed off — linked to the pre-existing CBC report.
    {
      id: "lab_s10",
      patientId: SEED_CBC_REPORT.patientId,
      patientName: SEED_CBC_REPORT.patientName,
      mrn: SEED_CBC_REPORT.mrn,
      panelId: "cbc",
      status: "COMPLETED",
      barcode: "LB-104821-CB",
      orderedAt: at(7, 30),
      results: { hemoglobin: 9.8, rbc: 4.9, wbc: 7.2, platelets: 240, hematocrit: 41 },
      reportId: SEED_CBC_REPORT.id,
    },
  ];
}

export function makeMockRadiologyTasks(): RadiologyTask[] {
  return [
    {
      id: "rad_t01",
      patientId: "pat_r01",
      patientName: "Vikram Singh",
      mrn: "104840",
      modality: "X-RAY",
      scheduledTime: at(9, 0),
      status: "SCHEDULED",
    },
    {
      id: "rad_t02",
      patientId: "pat_r02",
      patientName: "Pooja Desai",
      mrn: "104841",
      modality: "CT",
      scheduledTime: at(9, 30),
      status: "SCHEDULED",
    },
    {
      id: "rad_t03",
      patientId: SEED_MRI_REPORT.patientId,
      patientName: SEED_MRI_REPORT.patientName,
      mrn: SEED_MRI_REPORT.mrn,
      modality: "MRI",
      scheduledTime: at(10, 0),
      status: "SIGNED_OFF",
      reportId: SEED_MRI_REPORT.id,
    },
    {
      id: "rad_t04",
      patientId: "pat_r04",
      patientName: "Sanjay Yadav",
      mrn: "104842",
      modality: "X-RAY",
      scheduledTime: at(10, 30),
      status: "REPORTING",
    },
    {
      id: "rad_t05",
      patientId: "pat_r05",
      patientName: "Nisha Pillai",
      mrn: "104843",
      modality: "MRI",
      scheduledTime: at(11, 15),
      status: "SCHEDULED",
    },
  ];
}
