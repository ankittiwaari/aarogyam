import { useRef, useState } from "react";
import { ANALYTES, analytesForPanel, flagFor } from "./panels";
import type { AnalyteId, TemplateId } from "./panels";
import { generateBarcode } from "./diagnosticsStatus";
import { makeMockLabSamples, makeMockRadiologyTasks } from "./mockData";
import { putReport } from "./reportStore";
import type {
  DiagnosticReport,
  LabReportRow,
  LabSample,
  RadiologyTask,
} from "./types";

export type ResultValues = Partial<Record<AnalyteId, number>>;

function buildLabRows(panelId: LabSample["panelId"], results: ResultValues): LabReportRow[] {
  const rows: LabReportRow[] = [];
  for (const analyteId of analytesForPanel(panelId)) {
    const value = results[analyteId];
    if (value === undefined) continue;
    const { unit, low, high } = ANALYTES[analyteId];
    rows.push({ analyteId, value, unit, low, high, flag: flagFor(value, analyteId) });
  }
  return rows;
}

export function useDiagnostics() {
  const [labSamples, setLabSamples] = useState<LabSample[]>(makeMockLabSamples);
  const [radiologyTasks, setRadiologyTasks] = useState<RadiologyTask[]>(
    makeMockRadiologyTasks,
  );
  // Monotonic id source for newly signed reports.
  const reportSeq = useRef(1000);

  function patchSample(id: string, patch: Partial<LabSample>) {
    setLabSamples((curr) => curr.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function patchTask(id: string, patch: Partial<RadiologyTask>) {
    setRadiologyTasks((curr) => curr.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  // Collect a sample: generate its barcode and advance to result entry. Returns
  // the generated barcode for the confirmation toast, or null if not collectable.
  function collectSample(sampleId: string): string | null {
    const sample = labSamples.find((s) => s.id === sampleId);
    if (!sample || sample.status !== "PENDING_COLLECTION") return null;
    const barcode = generateBarcode(sample);
    patchSample(sampleId, { barcode, status: "PENDING_RESULT" });
    return barcode;
  }

  // Save entered analyte values and route the sample to pathologist verification.
  function submitResults(sampleId: string, values: ResultValues): void {
    patchSample(sampleId, { results: values, status: "TO_VERIFY" });
  }

  // Pathologist sign-off: freeze the entered results into a report, store it, and
  // mark the sample completed. Returns the new report id.
  function signOffLab(sampleId: string, signedBy: string): string | null {
    const sample = labSamples.find((s) => s.id === sampleId);
    if (!sample || sample.status !== "TO_VERIFY") return null;
    const reportId = `rep_lab_${(reportSeq.current += 1)}`;
    const report: DiagnosticReport = {
      id: reportId,
      type: "LAB",
      patientId: sample.patientId,
      patientName: sample.patientName,
      mrn: sample.mrn,
      signedBy,
      date: new Date().toISOString(),
      content: { kind: "LAB", panelId: sample.panelId, rows: buildLabRows(sample.panelId, sample.results) },
    };
    putReport(report);
    patchSample(sampleId, { status: "COMPLETED", reportId });
    return reportId;
  }

  // Move a scheduled study into reporting when its worklist row is opened.
  function beginReporting(taskId: string): void {
    const task = radiologyTasks.find((t) => t.id === taskId);
    if (!task || task.status !== "SCHEDULED") return;
    patchTask(taskId, { status: "REPORTING" });
  }

  // Finalise a radiology report: store it and mark the study signed off.
  function finalizeRadiology(
    taskId: string,
    input: { templateId: TemplateId | null; text: string; signedBy: string },
  ): string | null {
    const task = radiologyTasks.find((t) => t.id === taskId);
    if (!task || task.status === "SIGNED_OFF") return null;
    const reportId = `rep_rad_${(reportSeq.current += 1)}`;
    const report: DiagnosticReport = {
      id: reportId,
      type: "RADIOLOGY",
      patientId: task.patientId,
      patientName: task.patientName,
      mrn: task.mrn,
      signedBy: input.signedBy,
      date: new Date().toISOString(),
      content: {
        kind: "RADIOLOGY",
        modality: task.modality,
        templateId: input.templateId,
        text: input.text,
      },
    };
    putReport(report);
    patchTask(taskId, { status: "SIGNED_OFF", reportId });
    return reportId;
  }

  return {
    labSamples,
    radiologyTasks,
    collectSample,
    submitResults,
    signOffLab,
    beginReporting,
    finalizeRadiology,
  };
}

export type DiagnosticsManager = ReturnType<typeof useDiagnostics>;
