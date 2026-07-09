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
import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/patterns/PageHeader";
import {
  assignPatientToBed,
  makeMockFloors,
  makeMockPendingAdmissions,
  type Floor,
  type Patient,
} from "../../lib/ipd";
import { AdmissionCard } from "./AdmissionCard";
import { PendingAdmissionsSidebar } from "./PendingAdmissionsSidebar";
import { WardFloorSelector } from "./WardFloorSelector";
import { WardMatrix } from "./WardMatrix";

const BED_PREFIX = "bed:";

export function BedManagementPage() {
  const { t } = useTranslation();
  const [pending, setPending] = useState<Patient[]>(makeMockPendingAdmissions);
  const [floors, setFloors] = useState<Floor[]>(makeMockFloors);
  const [selectedFloorId, setSelectedFloorId] = useState(
    () => floors[0]?.id ?? "",
  );
  const [selectedWardId, setSelectedWardId] = useState(
    () => floors[0]?.wards[0]?.id ?? "",
  );
  const [activePatient, setActivePatient] = useState<Patient | null>(null);

  const selectedFloor =
    floors.find((f) => f.id === selectedFloorId) ?? floors[0];
  const selectedWard =
    selectedFloor?.wards.find((w) => w.id === selectedWardId) ??
    selectedFloor?.wards[0];

  const sensors = useSensors(
    // Small activation distance so plain clicks on the card don't start a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  );

  // Changing floor resets the ward to that floor's first ward, so the matrix
  // never shows a ward that doesn't belong to the chosen floor.
  function handleFloorChange(floorId: string) {
    setSelectedFloorId(floorId);
    const floor = floors.find((f) => f.id === floorId);
    setSelectedWardId(floor?.wards[0]?.id ?? "");
  }

  function handleDragStart(event: DragStartEvent) {
    const patient = event.active.data.current?.patient as Patient | undefined;
    if (patient) setActivePatient(patient);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActivePatient(null);
    const { active, over } = event;
    if (!over || !selectedWard) return;

    const overId = String(over.id);
    if (!overId.startsWith(BED_PREFIX)) return;
    const bedId = overId.slice(BED_PREFIX.length);

    const patient = pending.find((p) => p.id === active.id);
    if (!patient) return;

    const { floors: nextFloors, assigned } = assignPatientToBed(
      floors,
      selectedWard.id,
      bedId,
      patient,
    );
    if (!assigned) return;

    setFloors(nextFloors);
    setPending((curr) => curr.filter((p) => p.id !== patient.id));
  }

  const subtitle = selectedFloor
    ? `${t(selectedFloor.nameKey as never)}${selectedWard ? ` · ${t(selectedWard.nameKey as never)}` : ""}`
    : undefined;

  return (
    <>
      <PageHeader title={t("ipd.bedManagement.title")} subtitle={subtitle} />
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActivePatient(null)}
      >
        <div className="flex gap-[var(--space-section)] items-start">
          <PendingAdmissionsSidebar patients={pending} />
          <div className="flex-1 min-w-0 flex flex-col gap-[var(--space-section)]">
            <WardFloorSelector
              floors={floors}
              selectedFloorId={selectedFloorId}
              selectedWardId={selectedWardId}
              onFloorChange={handleFloorChange}
              onWardChange={setSelectedWardId}
            />
            {selectedWard && <WardMatrix ward={selectedWard} />}
          </div>
        </div>
        <DragOverlay dropAnimation={null}>
          {activePatient ? (
            <AdmissionCard patient={activePatient} overlay />
          ) : null}
        </DragOverlay>
      </DndContext>
    </>
  );
}
