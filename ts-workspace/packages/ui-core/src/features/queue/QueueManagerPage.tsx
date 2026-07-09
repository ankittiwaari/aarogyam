import { Megaphone, Stethoscope, Tv } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/patterns/PageHeader";
import { TabPanel, Tabs } from "../../components/ui/Tabs";
import { CallingConsole } from "./CallingConsole";
import { DoctorQueueWidget } from "./DoctorQueueWidget";
import { PublicQueueDisplay } from "./PublicQueueDisplay";
import { useQueueManager } from "./useQueueManager";

export function QueueManagerPage() {
  const { t } = useTranslation();
  const [view, setView] = useState("console");

  // One queue, shared by all three views — calling/skipping from the console or
  // the doctor widget updates the public display immediately.
  const queue = useQueueManager();

  const tabItems = [
    {
      value: "console",
      label: t("queue.tabs.console"),
      icon: <Megaphone className="h-[var(--icon)] w-[var(--icon)]" />,
    },
    {
      value: "widget",
      label: t("queue.tabs.widget"),
      icon: <Stethoscope className="h-[var(--icon)] w-[var(--icon)]" />,
    },
    {
      value: "display",
      label: t("queue.tabs.display"),
      icon: <Tv className="h-[var(--icon)] w-[var(--icon)]" />,
    },
  ];

  return (
    <>
      <PageHeader title={t("queue.title")} subtitle={t("queue.subtitle")} />
      <Tabs value={view} onValueChange={setView} items={tabItems}>
        <TabPanel value="console">
          <CallingConsole queue={queue} />
        </TabPanel>
        <TabPanel value="widget">
          <DoctorQueueWidget queue={queue} />
        </TabPanel>
        <TabPanel value="display">
          <PublicQueueDisplay queue={queue} />
        </TabPanel>
      </Tabs>
    </>
  );
}
