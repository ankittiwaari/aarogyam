import type { AnalyteId, Modality, PanelId, ResultFlag, TemplateId } from "./panels";

// ---- Lab ----

export const LAB_STATUSES = [
  "PENDING_COLLECTION",
  "PENDING_RESULT",
  "TO_VERIFY",
  "COMPLETED",
] as const;
export type LabStatus = (typeof LAB_STATUSES)[number];

export type LabSample = {
  id: string;
  patientId: string;
  patientName: string;
  mrn: string;
  // The ordered test. `testName` per the data contract is derived from this
  // stable panel id via i18n (diagnostics.panels.<panelId>) so it stays
  // translatable — we never store an English label on the record.
  panelId: PanelId;
  status: LabStatus;
  // Empty until the sample is collected; set when the barcode is generated.
  barcode: string;
  orderedAt: string; // ISO timestamp
  // Entered analyte values (partial while result entry is in progress).
  results: Partial<Record<AnalyteId, number>>;
  // Set once a pathologist signs off and a report is produced.
  reportId?: string;
};

// ---- Radiology ----

export const RADIOLOGY_STATUSES = ["SCHEDULED", "REPORTING", "SIGNED_OFF"] as const;
export type RadiologyStatus = (typeof RADIOLOGY_STATUSES)[number];

export type RadiologyTask = {
  id: string;
  patientId: string;
  patientName: string;
  mrn: string;
  modality: Modality;
  scheduledTime: string; // ISO timestamp (today's schedule)
  status: RadiologyStatus;
  reportId?: string;
};

// ---- Report ----

export const REPORT_TYPES = ["LAB", "RADIOLOGY"] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

// A single resulted analyte row, frozen onto the signed report.
export type LabReportRow = {
  analyteId: AnalyteId;
  value: number;
  unit: string;
  low: number | null;
  high: number | null;
  flag: ResultFlag;
};

export type LabReportContent = {
  kind: "LAB";
  panelId: PanelId;
  rows: LabReportRow[];
};

export type RadiologyReportContent = {
  kind: "RADIOLOGY";
  modality: Modality;
  templateId: TemplateId | null;
  text: string;
};

export type ReportContent = LabReportContent | RadiologyReportContent;

export type DiagnosticReport = {
  id: string;
  type: ReportType;
  patientId: string;
  // Carried on the report so the embeddable viewer can render the document
  // header from the report alone, without a second lookup.
  patientName: string;
  mrn: string;
  content: ReportContent;
  signedBy: string;
  date: string; // ISO timestamp when signed
};
