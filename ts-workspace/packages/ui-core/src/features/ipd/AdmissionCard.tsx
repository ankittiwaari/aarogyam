import { useDraggable } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import type { Patient } from "../../lib/ipd";

type AdmissionCardProps = {
  patient: Patient;
  // When the card is rendered inside <DragOverlay>, we don't want the
  // useDraggable wiring (overlay is a separate render of the same content).
  overlay?: boolean;
};

export function AdmissionCard({ patient, overlay = false }: AdmissionCardProps) {
  const { t } = useTranslation();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: patient.id,
    data: { kind: "patient", patient },
    disabled: overlay,
  });

  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      {...(overlay ? {} : attributes)}
      {...(overlay ? {} : listeners)}
      aria-roledescription={overlay ? undefined : t("ipd.bedManagement.draggable")}
      aria-label={`${patient.name} · ${patient.mrn}`}
      className={cn(
        "flex items-stretch gap-2 bg-[var(--color-surface)] border border-[var(--color-border-strong)] rounded-[var(--radius-md)]",
        "p-3 select-none",
        "transition-shadow duration-[var(--motion-fast)] ease-[var(--ease-out)]",
        "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
        overlay
          ? "shadow-[var(--shadow-lg)] cursor-grabbing"
          : "cursor-grab hover:shadow-[var(--shadow-sm)]",
        // Hide the original while the overlay is rendering so it doesn't
        // double up visually.
        !overlay && isDragging && "opacity-0",
      )}
      style={{ touchAction: "none" }}
    >
      <span
        aria-hidden
        className="flex items-center text-[var(--color-text-muted)] -ml-1"
      >
        <GripVertical className="w-[var(--icon)] h-[var(--icon)]" />
      </span>
      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)] truncate">
          {patient.name}
        </span>
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
          {patient.mrn}
        </span>
        <span
          className="mt-1 inline-block self-start text-[length:var(--font-size-xs)] px-1.5 py-0.5 rounded-[var(--radius-sm)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)]"
          title={patient.condition}
        >
          {patient.condition}
        </span>
      </div>
    </div>
  );
}
