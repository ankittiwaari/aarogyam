import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { useToast } from "../../components/ui/useToast";
import { ModalityWorklist } from "./ModalityWorklist";
import { RadiologyReportingDrawer, type FinalizeInput } from "./RadiologyReportingDrawer";
import { ReportViewerDrawer } from "./ReportViewerDrawer";
import type { DiagnosticsManager } from "./useDiagnostics";
import type { RadiologyTask } from "./types";

// The reporting radiologist would come from the auth session; stubbed here.
const SIGNING_RADIOLOGIST = "Dr. Prakash Reddy";

// PART B — Radiology Console. Modality worklist + reporting drawer, in
// `comfortable` density.
export function RadiologyConsole({ manager }: { manager: DiagnosticsManager }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [reportingTask, setReportingTask] = useState<RadiologyTask | null>(null);
  const [viewReportId, setViewReportId] = useState<string | null>(null);

  function handleOpenTask(task: RadiologyTask) {
    if (task.status === "SIGNED_OFF" && task.reportId) {
      setViewReportId(task.reportId);
      return;
    }
    manager.beginReporting(task.id);
    setReportingTask(task);
  }

  function handleFinalize(taskId: string, input: FinalizeInput) {
    const reportId = manager.finalizeRadiology(taskId, {
      ...input,
      signedBy: SIGNING_RADIOLOGIST,
    });
    setReportingTask(null);
    if (!reportId) return;
    showToast({
      variant: "success",
      title: t("diagnostics.radiology.toastTitle"),
      description: t("diagnostics.radiology.toastBody"),
    });
    setViewReportId(reportId);
  }

  return (
    <DensityProvider density="comfortable">
      <ModalityWorklist tasks={manager.radiologyTasks} onOpenTask={handleOpenTask} />

      <RadiologyReportingDrawer
        task={reportingTask}
        onClose={() => setReportingTask(null)}
        onFinalize={handleFinalize}
      />
      <ReportViewerDrawer reportId={viewReportId} onClose={() => setViewReportId(null)} />
    </DensityProvider>
  );
}
