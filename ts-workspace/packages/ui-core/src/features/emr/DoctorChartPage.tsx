import {
  ClipboardList,
  FileText,
  MessageSquareText,
  Pill,
  Printer,
  Stethoscope,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { PageHeader } from "../../components/patterns/PageHeader";
import { PatientBanner } from "../../components/patterns/PatientBanner";
import { Button } from "../../components/ui/Button";
import { TabPanel, Tabs } from "../../components/ui/Tabs";
import { ClinicalNotesTab } from "./ClinicalNotesTab";
import { makeMockChart } from "./mockData";
import { OrdersTab } from "./OrdersTab";
import { PrescriptionsTab } from "./PrescriptionsTab";
import { ProblemListTab } from "./ProblemListTab";
import type {
  ChartData,
  ClinicalNote,
  Order,
  Prescription,
  Problem,
} from "./types";
import { VisitSummaryTab } from "./VisitSummaryTab";

const TABS = ["summary", "notes", "problems", "orders", "prescriptions"] as const;
type TabValue = (typeof TABS)[number];

function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}

export function DoctorChartPage() {
  const { t } = useTranslation();
  const [chart, setChart] = useState<ChartData>(makeMockChart);
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get("tab");
  const tab: TabValue = TABS.includes(tabParam as TabValue)
    ? (tabParam as TabValue)
    : "summary";

  function setTab(next: string) {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.set("tab", next);
        return params;
      },
      { replace: true },
    );
  }

  // New clinical entries are attributed to the attending clinician on this chart.
  const clinician = chart.patient.attendingDoctor;

  // ---- Notes ----
  function saveNote(note: ClinicalNote) {
    setChart((c) => {
      const exists = c.notes.some((n) => n.id === note.id);
      return {
        ...c,
        notes: exists
          ? c.notes.map((n) => (n.id === note.id ? note : n))
          : [...c.notes, note],
      };
    });
  }
  function newNoteId() {
    return newId("note");
  }

  // ---- Problems ----
  function saveProblem(problem: Problem) {
    setChart((c) => {
      const exists = c.problems.some((p) => p.id === problem.id);
      // Only one primary problem at a time.
      const cleared = problem.isPrimary
        ? c.problems.map((p) => ({ ...p, isPrimary: false }))
        : c.problems;
      return {
        ...c,
        problems: exists
          ? cleared.map((p) => (p.id === problem.id ? problem : p))
          : [...cleared, problem],
      };
    });
  }
  function removeProblem(id: string) {
    setChart((c) => ({ ...c, problems: c.problems.filter((p) => p.id !== id) }));
  }
  function newProblemId() {
    return newId("prob");
  }

  // ---- Orders ----
  function addOrders(orders: Order[]) {
    setChart((c) => ({ ...c, orders: [...c.orders, ...orders] }));
  }
  function cancelOrder(id: string, reason: string) {
    setChart((c) => ({
      ...c,
      orders: c.orders.map((o) =>
        o.id === id ? { ...o, status: "cancelled", cancelReason: reason } : o,
      ),
    }));
  }
  function newOrderId() {
    return newId("ord");
  }

  // ---- Prescriptions ----
  function addPrescription(rx: Prescription) {
    setChart((c) => ({ ...c, prescriptions: [...c.prescriptions, rx] }));
  }
  function stopPrescription(id: string, reason: string) {
    setChart((c) => ({
      ...c,
      prescriptions: c.prescriptions.map((p) =>
        p.id === id ? { ...p, status: "stopped", stopReason: reason } : p,
      ),
    }));
  }
  function newRxId() {
    return newId("rx");
  }

  const p = chart.patient;
  const tabItems = [
    {
      value: "summary",
      label: t("emr.tabs.summary"),
      icon: <Stethoscope className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "notes",
      label: t("emr.tabs.notes"),
      icon: <MessageSquareText className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "problems",
      label: t("emr.tabs.problems"),
      icon: <ClipboardList className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "orders",
      label: t("emr.tabs.orders"),
      icon: <FileText className="w-[var(--icon)] h-[var(--icon)]" />,
    },
    {
      value: "prescriptions",
      label: t("emr.tabs.prescriptions"),
      icon: <Pill className="w-[var(--icon)] h-[var(--icon)]" />,
    },
  ];

  return (
    <DensityProvider density="comfortable">
      <PatientBanner
        name={p.name}
        honorific={p.honorific}
        ageDisplay={p.ageDisplay}
        sex={p.sex}
        uhid={p.uhid}
        abha={p.abha}
        ward={p.ward}
        bed={p.bed}
        encounterLabel={p.encounterId}
        allergies={
          p.allergies === "unknown"
            ? "unknown"
            : p.allergies.map((a) => a.substance)
        }
        alerts={p.alerts}
      />

      <PageHeader
        title={t("emr.title")}
        subtitle={t("emr.subtitle", {
          doctor: p.attendingDoctor,
          complaint: p.chiefComplaint,
        })}
        actions={
          <Button
            variant="ghost"
            leadingIcon={<Printer className="w-[var(--icon)] h-[var(--icon)]" />}
            onClick={() => window.print()}
          >
            {t("emr.printChart")}
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab} items={tabItems}>
        <TabPanel value="summary">
          <VisitSummaryTab chart={chart} onNavigate={setTab} />
        </TabPanel>
        <TabPanel value="notes">
          <ClinicalNotesTab
            notes={chart.notes}
            clinician={clinician}
            onSave={saveNote}
            makeId={newNoteId}
          />
        </TabPanel>
        <TabPanel value="problems">
          <ProblemListTab
            problems={chart.problems}
            clinician={clinician}
            onSave={saveProblem}
            onRemove={removeProblem}
            makeId={newProblemId}
          />
        </TabPanel>
        <TabPanel value="orders">
          <OrdersTab
            orders={chart.orders}
            patient={p}
            clinician={clinician}
            onAdd={addOrders}
            onCancel={cancelOrder}
            makeId={newOrderId}
          />
        </TabPanel>
        <TabPanel value="prescriptions">
          <PrescriptionsTab
            prescriptions={chart.prescriptions}
            patient={p}
            clinician={clinician}
            onAdd={addPrescription}
            onStop={stopPrescription}
            makeId={newRxId}
          />
        </TabPanel>
      </Tabs>
    </DensityProvider>
  );
}
