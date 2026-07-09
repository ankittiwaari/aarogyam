import { ClipboardList, ShoppingCart, Undo2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TabPanel, Tabs } from "../../../components/ui/Tabs";
import { DensityProvider } from "../../../app/providers/DensityProvider";
import { CounterSale } from "./CounterSale";
import { EmrPrescriptionFulfillment } from "./EmrPrescriptionFulfillment";
import { Returns } from "./Returns";

// The counter is a high-throughput, data-entry surface → compact density (§4).
export function PharmacyCounter() {
  const { t } = useTranslation();
  const [tab, setTab] = useState("emr");

  const items = [
    {
      value: "emr",
      label: t("pharmacy.counter.tabs.emr"),
      icon: <ClipboardList className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "walkin",
      label: t("pharmacy.counter.tabs.walkin"),
      icon: <ShoppingCart className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "returns",
      label: t("pharmacy.counter.tabs.returns"),
      icon: <Undo2 className="w-[var(--icon)] h-[var(--icon)]" />,
    },
  ];

  return (
    <DensityProvider density="compact">
      <Tabs value={tab} onValueChange={setTab} items={items}>
        <TabPanel value="emr">
          <EmrPrescriptionFulfillment />
        </TabPanel>
        <TabPanel value="walkin">
          <CounterSale />
        </TabPanel>
        <TabPanel value="returns">
          <Returns />
        </TabPanel>
      </Tabs>
    </DensityProvider>
  );
}
