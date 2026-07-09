import { useDroppable } from "@dnd-kit/core";
import {
  CheckCircle2,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import { patientInitials, type Bed, type BedStatus } from "../../lib/ipd";

type StatusStyle = {
  surface: string; // bg + border + text combined classes
  icon: LucideIcon | null;
  labelKey:
    | "ipd.bedManagement.legend.vacant"
    | "ipd.bedManagement.legend.occupied"
    | "ipd.bedManagement.legend.cleaning"
    | "ipd.bedManagement.legend.maintenance";
};

// Status → token mapping. Visual intent matches the brief's emerald/blue/amber/red
// but flips correctly under the dark theme used on ICU monitors.
const STATUS_STYLES: Record<BedStatus, StatusStyle> = {
  VACANT: {
    surface:
      "bg-[var(--color-success-subtle)] border-[var(--color-success)] text-[var(--color-success)]",
    icon: CheckCircle2,
    labelKey: "ipd.bedManagement.legend.vacant",
  },
  OCCUPIED: {
    surface:
      "bg-[var(--color-primary-subtle)] border-[var(--color-primary)] text-[var(--color-primary)]",
    icon: null, // patient initials sit in the centre instead
    labelKey: "ipd.bedManagement.legend.occupied",
  },
  CLEANING: {
    surface:
      "bg-[var(--color-warning-subtle)] border-[var(--color-warning)] text-[var(--color-warning)]",
    icon: Sparkles,
    labelKey: "ipd.bedManagement.legend.cleaning",
  },
  MAINTENANCE: {
    surface:
      "bg-[var(--color-danger-subtle)] border-[var(--color-danger)] text-[var(--color-danger)]",
    icon: Wrench,
    labelKey: "ipd.bedManagement.legend.maintenance",
  },
};

type BedSquareProps = {
  bed: Bed;
};

export function BedSquare({ bed }: BedSquareProps) {
  const { t } = useTranslation();
  const style = STATUS_STYLES[bed.status];
  const isDroppable = bed.status === "VACANT";

  const { setNodeRef, isOver, active } = useDroppable({
    id: `bed:${bed.id}`,
    disabled: !isDroppable,
    data: { kind: "bed", bedId: bed.id, status: bed.status },
  });

  const isActiveDropTarget = isDroppable && isOver && active !== null;

  // Aria label carries the bed number + full status (+ patient name on
  // OCCUPIED) so screen readers don't depend on colour or icon recognition.
  const statusLabel = t(style.labelKey);
  const ariaLabel =
    bed.status === "OCCUPIED" && bed.patient
      ? `${t("ipd.bedManagement.bed.aria.bed")} ${bed.number} — ${statusLabel} — ${bed.patient.name} (${bed.patient.mrn})`
      : `${t("ipd.bedManagement.bed.aria.bed")} ${bed.number} — ${statusLabel}`;

  return (
    <div
      ref={isDroppable ? setNodeRef : undefined}
      role={isDroppable ? "button" : undefined}
      aria-label={ariaLabel}
      aria-disabled={!isDroppable || undefined}
      title={
        bed.status === "OCCUPIED" && bed.patient
          ? `${bed.patient.name} · ${bed.patient.mrn}`
          : `${statusLabel}`
      }
      className={cn(
        "relative aspect-square rounded-[var(--radius-md)] border flex flex-col items-center justify-center gap-1",
        "transition-shadow duration-[var(--motion-fast)] ease-[var(--ease-out)]",
        style.surface,
        isActiveDropTarget &&
          "shadow-[0_0_0_3px_var(--color-success)] bg-[color-mix(in_srgb,var(--color-success)_18%,var(--color-surface))]",
      )}
    >
      <span
        aria-hidden
        className="absolute top-1 left-1.5 text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] tabular-nums opacity-80"
      >
        {bed.number}
      </span>

      {bed.status === "OCCUPIED" && bed.patient ? (
        <span
          aria-hidden
          className="text-base font-[var(--fw-semibold)] tabular-nums"
        >
          {patientInitials(bed.patient.name)}
        </span>
      ) : style.icon ? (
        <style.icon aria-hidden className="w-5 h-5" />
      ) : null}

      <span
        aria-hidden
        className="text-[length:10px] uppercase tracking-wide leading-none font-[var(--fw-medium)] opacity-80"
      >
        {statusLabel}
      </span>
    </div>
  );
}
