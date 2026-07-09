import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useState } from "react";
import { DischargeCard } from "./DischargeCard";
import { DischargeConfirmDialog } from "./DischargeConfirmDialog";
import { DischargedTodayList, type DischargedEntry } from "./DischargedTodayList";
import { KanbanColumn } from "./KanbanColumn";
import { STATUS_ORDER } from "./dischargeStatus";
import { SummaryDrawer } from "./SummaryDrawer";
import {
  makeMockDischargePatients,
  makeMockSummaries,
} from "./mockData";
import type { DischargePatient, DischargeStatus } from "./types";

const COL_PREFIX = "col:";

export function DischargeKanban() {
  const [patients, setPatients] = useState<DischargePatient[]>(
    makeMockDischargePatients,
  );
  const [summaries] = useState(makeMockSummaries);
  const [activePatient, setActivePatient] = useState<DischargePatient | null>(
    null,
  );
  const [summaryPatient, setSummaryPatient] = useState<DischargePatient | null>(
    null,
  );
  // Patient awaiting the §6 discharge confirmation, and the session log of those
  // already discharged off the board.
  const [dischargingPatient, setDischargingPatient] =
    useState<DischargePatient | null>(null);
  const [discharged, setDischarged] = useState<DischargedEntry[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  );

  function toggleChecklist(patientId: string, itemId: string) {
    setPatients((curr) =>
      curr.map((p) =>
        p.id === patientId
          ? {
              ...p,
              checklists: p.checklists.map((c) =>
                c.id === itemId ? { ...c, isCompleted: !c.isCompleted } : c,
              ),
            }
          : p,
      ),
    );
  }

  function handleDragStart(event: DragStartEvent) {
    const patient = event.active.data.current?.patient as
      | DischargePatient
      | undefined;
    if (patient) setActivePatient(patient);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActivePatient(null);
    const { active, over } = event;
    if (!over) return;
    const overId = String(over.id);
    if (!overId.startsWith(COL_PREFIX)) return;
    const nextStatus = overId.slice(COL_PREFIX.length) as DischargeStatus;

    setPatients((curr) =>
      curr.map((p) =>
        p.id === active.id && p.status !== nextStatus
          ? { ...p, status: nextStatus }
          : p,
      ),
    );
  }

  // Signing marks the summary signed. From Pending Medical it also advances the
  // card to pharmacy (the summary IS the medical-clearance gate); a card already
  // dragged further along keeps its stage and is just marked signed.
  function handleSign(patientId: string) {
    setPatients((curr) =>
      curr.map((p) =>
        p.id === patientId
          ? {
              ...p,
              summarySigned: true,
              status:
                p.status === "PENDING_MEDICAL" ? "PENDING_PHARMACY" : p.status,
            }
          : p,
      ),
    );
    setSummaryPatient(null);
  }

  // Confirmed discharge: take the patient off the board and record them in the
  // session log. Irreversible — reached only through the confirm dialog.
  function handleDischargeConfirm(patientId: string) {
    const target = patients.find((p) => p.id === patientId);
    if (!target) return;
    setPatients((curr) => curr.filter((p) => p.id !== patientId));
    setDischarged((curr) => [{ patient: target, at: new Date() }, ...curr]);
    setDischargingPatient(null);
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActivePatient(null)}
    >
      <div className="flex gap-4 overflow-x-auto pb-2">
        {STATUS_ORDER.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            patients={patients.filter((p) => p.status === status)}
            onToggleChecklist={toggleChecklist}
            onGenerateSummary={setSummaryPatient}
            onDischarge={setDischargingPatient}
          />
        ))}
      </div>

      {discharged.length > 0 && <DischargedTodayList entries={discharged} />}

      <DragOverlay dropAnimation={null}>
        {activePatient ? (
          <DischargeCard
            patient={activePatient}
            onToggleChecklist={() => {}}
            onGenerateSummary={() => {}}
            onDischarge={() => {}}
            overlay
          />
        ) : null}
      </DragOverlay>

      <SummaryDrawer
        open={summaryPatient !== null}
        onOpenChange={(o) => !o && setSummaryPatient(null)}
        patient={summaryPatient}
        summary={
          summaryPatient ? (summaries[summaryPatient.id] ?? null) : null
        }
        onSign={handleSign}
        readOnly={summaryPatient?.summarySigned ?? false}
      />

      <DischargeConfirmDialog
        open={dischargingPatient !== null}
        onOpenChange={(o) => !o && setDischargingPatient(null)}
        patient={dischargingPatient}
        onConfirm={handleDischargeConfirm}
      />
    </DndContext>
  );
}
