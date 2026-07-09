import { BarChart3, Boxes, ScrollText, Truck, Users } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/patterns/PageHeader";
import { TabPanel, Tabs } from "../../components/ui/Tabs";
import { ToastProvider } from "../../components/ui/Toast";
import { PharmacyCounter } from "./counter/PharmacyCounter";
import { InventoryDashboard } from "./inventory/InventoryDashboard";
import { PatientsPanel } from "./patients/PatientsPanel";
import { ProcurementConsole } from "./procurement/ProcurementConsole";
import { ReportsPanel } from "./reports/ReportsPanel";
import { PharmacyStoreProvider } from "./PharmacyStoreProvider";

// Parent layout for the Pharmacy & Supply Chain module. One store provider wraps
// all five consoles so dispensing, stock, procurement, patient history and
// reports read and mutate the same live inventory. ToastProvider sits outermost
// so overlays anywhere in the module can raise confirmations.
export function PharmacyModule() {
  const { t } = useTranslation();
  const [tab, setTab] = useState("counter");

  const items = [
    {
      value: "counter",
      label: t("pharmacy.tabs.counter"),
      icon: <ScrollText className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "inventory",
      label: t("pharmacy.tabs.inventory"),
      icon: <Boxes className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "procurement",
      label: t("pharmacy.tabs.procurement"),
      icon: <Truck className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "patients",
      label: t("pharmacy.tabs.patients"),
      icon: <Users className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "reports",
      label: t("pharmacy.tabs.reports"),
      icon: <BarChart3 className="w-[var(--icon)] h-[var(--icon)]" />,
    },
  ];

  return (
    <ToastProvider>
      <PharmacyStoreProvider>
        <PageHeader title={t("pharmacy.title")} subtitle={t("pharmacy.subtitle")} />
        <Tabs value={tab} onValueChange={setTab} items={items}>
          <TabPanel value="counter">
            <PharmacyCounter />
          </TabPanel>
          <TabPanel value="inventory">
            <InventoryDashboard />
          </TabPanel>
          <TabPanel value="procurement">
            <ProcurementConsole />
          </TabPanel>
          <TabPanel value="patients">
            <PatientsPanel />
          </TabPanel>
          <TabPanel value="reports">
            <ReportsPanel />
          </TabPanel>
        </Tabs>
      </PharmacyStoreProvider>
    </ToastProvider>
  );
}
