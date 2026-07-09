import { flagFor } from "./panels";
import type { AnalyteId } from "./panels";
import { ANALYTES } from "./panels";
import type { DiagnosticReport, LabReportRow } from "./types";

// Pre-existing signed reports used to seed the report store, so the embeddable
// viewer has something to render immediately and the worklists can link to
// already-completed work. Pure data — no store/state dependency.

function row(analyteId: AnalyteId, value: number): LabReportRow {
  const { unit, low, high } = ANALYTES[analyteId];
  return { analyteId, value, unit, low, high, flag: flagFor(value, analyteId) };
}

const SIGNED_AT = new Date(2026, 5, 20, 9, 5).toISOString();
const SIGNED_AT_MRI = new Date(2026, 5, 20, 10, 35).toISOString();

// CBC with an abnormal (low) haemoglobin — must surface in red in the viewer.
export const SEED_CBC_REPORT: DiagnosticReport = {
  id: "rep_cbc_001",
  type: "LAB",
  patientId: "pat_d01",
  patientName: "Asha Verma",
  mrn: "104821",
  signedBy: "Dr. Meera Subramanian",
  date: SIGNED_AT,
  content: {
    kind: "LAB",
    panelId: "cbc",
    rows: [
      row("hemoglobin", 9.8),
      row("rbc", 4.9),
      row("wbc", 7.2),
      row("platelets", 240),
      row("hematocrit", 41),
    ],
  },
};

export const SEED_MRI_REPORT: DiagnosticReport = {
  id: "rep_mri_001",
  type: "RADIOLOGY",
  patientId: "pat_d02",
  patientName: "Rakesh Khanna",
  mrn: "104822",
  signedBy: "Dr. Prakash Reddy",
  date: SIGNED_AT_MRI,
  content: {
    kind: "RADIOLOGY",
    modality: "MRI",
    templateId: "normal_knee_mri",
    text:
      "CLINICAL HISTORY: Right knee pain following sporting injury.\n\n" +
      "TECHNIQUE: Multiplanar, multisequence MRI of the right knee was performed " +
      "without intravenous contrast.\n\n" +
      "FINDINGS:\n" +
      "- Anterior and posterior cruciate ligaments are intact.\n" +
      "- Medial and lateral collateral ligaments are intact.\n" +
      "- Medial meniscus shows grade II intrasubstance signal without a discrete tear.\n" +
      "- Lateral meniscus is unremarkable.\n" +
      "- Articular cartilage is preserved. No osteochondral defect.\n" +
      "- Small joint effusion. No Baker cyst.\n\n" +
      "IMPRESSION:\n" +
      "1. Grade II mucoid degeneration of the medial meniscus; no full-thickness tear.\n" +
      "2. Small reactive joint effusion.",
  },
};

export const SEED_REPORTS: DiagnosticReport[] = [SEED_CBC_REPORT, SEED_MRI_REPORT];
