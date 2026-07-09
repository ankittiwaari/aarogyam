import { useEffect, useState } from "react";
import { getReport } from "./reportStore";
import type { DiagnosticReport } from "./types";

export type ReportState =
  | { status: "loading" }
  | { status: "notFound" }
  | { status: "ready"; report: DiagnosticReport };

// Resolves a report by id from the report store. Modelled as async (with a short
// delay) so the viewer exercises a real loading path — today it reads an
// in-memory store; tomorrow it's a TanStack Query against /api/reports/:id.
export function useReport(reportId: string): ReportState {
  const [state, setState] = useState<ReportState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      const report = getReport(reportId);
      setState(report ? { status: "ready", report } : { status: "notFound" });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [reportId]);

  return state;
}
