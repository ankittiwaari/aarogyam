import { Barcode, ClipboardList, FlaskConical, Stamp } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { TabPanel, Tabs } from "../../components/ui/Tabs";
import { useToast } from "../../components/ui/useToast";
import { PathologistSignOff } from "./PathologistSignOff";
import { ReportViewerDrawer } from "./ReportViewerDrawer";
import { ResultEntryWorklist } from "./ResultEntryWorklist";
import { SampleCollectionTable } from "./SampleCollectionTable";
import type { AnalyteId } from "./panels";
import type { DiagnosticsManager } from "./useDiagnostics";
import type { LabSample } from "./types";

// The signing pathologist would come from the auth session; stubbed here.
const SIGNING_PATHOLOGIST = "Dr. Meera Subramanian";

// PART A — Lab Technician Dashboard. A fast, status-driven worklist for lab staff,
// in `compact` density for maximum throughput.
export function LabTechnicianDashboard({ manager }: { manager: DiagnosticsManager }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [tab, setTab] = useState("collection");
  const [reportId, setReportId] = useState<string | null>(null);

  const byStatus = (status: LabSample["status"]) =>
    manager.labSamples.filter((s) => s.status === status);
  const pendingCollection = byStatus("PENDING_COLLECTION");
  const pendingResult = byStatus("PENDING_RESULT");
  const toVerify = byStatus("TO_VERIFY");
  const completed = byStatus("COMPLETED");

  function handleCollect(sample: LabSample) {
    const barcode = manager.collectSample(sample.id);
    if (!barcode) return;
    showToast({
      variant: "success",
      icon: <Barcode className="w-[var(--icon)] h-[var(--icon)]" />,
      title: t("diagnostics.lab.collection.toastTitle"),
      description: t("diagnostics.lab.collection.toastBody", {
        name: sample.patientName,
        barcode,
      }),
    });
  }

  function handleSubmitResults(sampleId: string, values: Partial<Record<AnalyteId, number>>) {
    manager.submitResults(sampleId, values);
    showToast({
      variant: "success",
      title: t("diagnostics.lab.entry.toastTitle"),
      description: t("diagnostics.lab.entry.toastBody"),
    });
  }

  function handleSignOff(sampleId: string) {
    const newReportId = manager.signOffLab(sampleId, SIGNING_PATHOLOGIST);
    if (!newReportId) return;
    showToast({
      variant: "success",
      title: t("diagnostics.lab.signoff.toastTitle"),
      description: t("diagnostics.lab.signoff.toastBody"),
    });
    setReportId(newReportId);
  }

  const tabItems = [
    {
      value: "collection",
      label: t("diagnostics.lab.tabs.collection", { count: pendingCollection.length }),
      icon: <FlaskConical className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "entry",
      label: t("diagnostics.lab.tabs.entry", { count: pendingResult.length }),
      icon: <ClipboardList className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "signoff",
      label: t("diagnostics.lab.tabs.signoff", { count: toVerify.length }),
      icon: <Stamp className="w-[var(--icon)] h-[var(--icon)]" />,
    },
  ];

  return (
    <DensityProvider density="compact">
      <Tabs value={tab} onValueChange={setTab} items={tabItems}>
        <TabPanel value="collection">
          <SampleCollectionTable samples={pendingCollection} onCollect={handleCollect} />
        </TabPanel>
        <TabPanel value="entry">
          <ResultEntryWorklist samples={pendingResult} onSubmitResults={handleSubmitResults} />
        </TabPanel>
        <TabPanel value="signoff">
          <PathologistSignOff
            samples={toVerify}
            completed={completed}
            onSignOff={handleSignOff}
            onViewReport={setReportId}
          />
        </TabPanel>
      </Tabs>

      <ReportViewerDrawer reportId={reportId} onClose={() => setReportId(null)} />
    </DensityProvider>
  );
}
