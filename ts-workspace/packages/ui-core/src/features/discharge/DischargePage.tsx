import { History, IndianRupee, LayoutGrid } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { PageHeader } from "../../components/patterns/PageHeader";
import { Label } from "../../components/ui/Label";
import { Select } from "../../components/ui/Select";
import { TabPanel, Tabs } from "../../components/ui/Tabs";
import { DischargeHistory } from "./DischargeHistory";
import { DischargeKanban } from "./DischargeKanban";
import { DISCHARGE_PARAM, resolveDischargeTab } from "./dischargeUrl";
import { FinancialWidget } from "./FinancialWidget";
import {
  makeMockDischargePatients,
  makeMockFinancials,
} from "./mockData";

export function DischargePage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = resolveDischargeTab(searchParams);

  function handleTabChange(next: string) {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        // Board is the default — keep it out of the URL for a clean /discharge.
        if (next === "board") params.delete(DISCHARGE_PARAM.tab);
        else params.set(DISCHARGE_PARAM.tab, next);
        // The record drawer only lives on History; drop it when leaving.
        if (next !== "history") params.delete(DISCHARGE_PARAM.record);
        return params;
      },
      { replace: true },
    );
  }

  const [patients] = useState(makeMockDischargePatients);
  const [financials] = useState(makeMockFinancials);

  // Only patients that have a financial summary are selectable in Part B.
  const billable = patients.filter((p) => financials[p.id]);
  const [selectedId, setSelectedId] = useState(
    () => billable[0]?.id ?? "",
  );
  const selectedPatient = billable.find((p) => p.id === selectedId);
  const selectedSummary = financials[selectedId];

  const tabItems = [
    {
      value: "board",
      label: t("discharge.tabs.board"),
      icon: <LayoutGrid className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "financials",
      label: t("discharge.tabs.financials"),
      icon: <IndianRupee className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "history",
      label: t("discharge.tabs.history"),
      icon: <History className="w-[var(--icon)] h-[var(--icon)]" />,
    },
  ];

  return (
    <>
      <PageHeader
        title={t("discharge.title")}
        subtitle={t("discharge.subtitle")}
      />
      <Tabs value={activeTab} onValueChange={handleTabChange} items={tabItems}>
        <TabPanel value="board">
          <DischargeKanban />
        </TabPanel>
        <TabPanel value="financials">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5 max-w-[280px]">
              <Label htmlFor="fin-patient">
                {t("discharge.financials.selectPatient")}
              </Label>
              <Select
                id="fin-patient"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {billable.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.mrn}
                  </option>
                ))}
              </Select>
            </div>
            {selectedPatient && selectedSummary ? (
              <FinancialWidget
                summary={selectedSummary}
                patientName={selectedPatient.name}
              />
            ) : (
              <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
                {t("discharge.financials.noData")}
              </p>
            )}
          </div>
        </TabPanel>
        <TabPanel value="history">
          <DischargeHistory />
        </TabPanel>
      </Tabs>
    </>
  );
}
