import { Activity, Bell, ClipboardList, Table2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { Card } from "../../components/ui/Card";
import { TabPanel, Tabs } from "../../components/ui/Tabs";
import { EmarGrid } from "./EmarGrid";
import { HandoverCards } from "./HandoverCards";
import {
  makeMockAdmissions,
  makeMockDischarges,
  makeMockIncidents,
  makeMockMedications,
  makeMockPatients,
  makeMockPendingLabs,
  makeMockVitals,
} from "./mockData";
import type { MedicationStatus } from "./types";
import { WardVitalsGlance } from "./WardVitalsGlance";

const NEWS_CRITICAL = 5;

export function NursingStationPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState("emar");

  const [patients] = useState(makeMockPatients);
  const [medications, setMedications] = useState(makeMockMedications);
  const [vitals] = useState(makeMockVitals);

  const [incidents] = useState(makeMockIncidents);
  const [labs] = useState(makeMockPendingLabs);
  const [admissions] = useState(makeMockAdmissions);
  const [discharges] = useState(makeMockDischarges);

  // Active alerts feeding the notification bell: every patient alert plus each
  // critical NEWS score.
  const alertCount =
    patients.reduce((sum, p) => sum + p.alerts.length, 0) +
    patients.filter((p) => p.newsScore >= NEWS_CRITICAL).length;

  function updateMedication(
    medId: string,
    status: MedicationStatus,
    reason?: string,
  ) {
    setMedications((curr) =>
      curr.map((m) => (m.id === medId ? { ...m, status, reason } : m)),
    );
  }

  const tabItems = [
    {
      value: "emar",
      label: t("nursing.tabs.emar"),
      icon: <ClipboardList className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "vitals",
      label: t("nursing.tabs.vitals"),
      icon: <Table2 className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "handover",
      label: t("nursing.tabs.handover"),
      icon: <Activity className="w-[var(--icon)] h-[var(--icon)]" />,
    },
  ];

  return (
    <DensityProvider density="compact">
      <Card className="px-4 py-3 mb-[var(--space-section)] flex items-center justify-between gap-3 flex-wrap">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-lg font-[var(--fw-semibold)] text-[var(--color-text)]">
            {t("nursing.title")}
          </h1>
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
            {t("nursing.ward")} · {t("nursing.shift")}
          </p>
        </div>
        <button
          type="button"
          className="relative inline-flex items-center justify-center w-10 h-10 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
          aria-label={t("nursing.notifications", { count: alertCount })}
          title={t("nursing.notifications", { count: alertCount })}
        >
          <Bell className="w-[var(--icon)] h-[var(--icon)]" />
          {alertCount > 0 && (
            <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[1.1rem] h-[1.1rem] px-1 rounded-[var(--radius-full)] bg-[var(--color-danger)] text-white text-[length:10px] font-[var(--fw-semibold)] tabular-nums">
              {alertCount}
            </span>
          )}
        </button>
      </Card>

      <Tabs value={tab} onValueChange={setTab} items={tabItems}>
        <TabPanel value="emar">
          <EmarGrid
            patients={patients}
            medications={medications}
            onUpdateMedication={updateMedication}
          />
        </TabPanel>
        <TabPanel value="vitals">
          <WardVitalsGlance patients={patients} vitals={vitals} />
        </TabPanel>
        <TabPanel value="handover">
          <HandoverCards
            incidents={incidents}
            labs={labs}
            admissions={admissions}
            discharges={discharges}
          />
        </TabPanel>
      </Tabs>
    </DensityProvider>
  );
}
