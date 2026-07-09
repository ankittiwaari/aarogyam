import { SEED_REPORTS } from "./seedReports";
import type { DiagnosticReport } from "./types";

// A tiny in-memory report repository. It exists so the embeddable
// <DiagnosticReportViewer reportId={…}/> can fetch a report by id alone,
// without being wired to any page's React state. In production this is the
// `/api/reports/:id` cache; here it's a Map seeded with the demo reports and
// written to when a report is signed off.

const store = new Map<DiagnosticReport["id"], DiagnosticReport>();

for (const report of SEED_REPORTS) {
  store.set(report.id, report);
}

export function putReport(report: DiagnosticReport): void {
  store.set(report.id, report);
}

export function getReport(id: string): DiagnosticReport | undefined {
  return store.get(id);
}
