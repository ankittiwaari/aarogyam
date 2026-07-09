import { FlaskConical, Scan } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/patterns/PageHeader";
import { TabPanel, Tabs } from "../../components/ui/Tabs";
import { ToastProvider } from "../../components/ui/Toast";
import { LabTechnicianDashboard } from "./LabTechnicianDashboard";
import { RadiologyConsole } from "./RadiologyConsole";
import { useDiagnostics } from "./useDiagnostics";

// Diagnostics module shell: Lab and Radiology share one in-memory manager so a
// report signed in one place is immediately viewable everywhere. ToastProvider
// hosts the transient confirmations both consoles raise.
export function DiagnosticsPage() {
  const { t } = useTranslation();
  const [section, setSection] = useState("lab");
  const manager = useDiagnostics();

  const tabItems = [
    {
      value: "lab",
      label: t("diagnostics.tabs.lab"),
      icon: <FlaskConical className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "radiology",
      label: t("diagnostics.tabs.radiology"),
      icon: <Scan className="w-[var(--icon)] h-[var(--icon)]" />,
    },
  ];

  return (
    <ToastProvider>
      <PageHeader title={t("diagnostics.title")} subtitle={t("diagnostics.subtitle")} />
      <Tabs value={section} onValueChange={setSection} items={tabItems}>
        <TabPanel value="lab">
          <LabTechnicianDashboard manager={manager} />
        </TabPanel>
        <TabPanel value="radiology">
          <RadiologyConsole manager={manager} />
        </TabPanel>
      </Tabs>
    </ToastProvider>
  );
}
