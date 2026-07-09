import { useTranslation } from "react-i18next";
import type { ChartPatient } from "./types";

// Two-identifier patient verification shown at the point of any clinical write
// (§6) — order entry, prescribing. Always name + UHID, plus bed for IPD.
export function PatientIdentityStrip({ patient }: { patient: ChartPatient }) {
  const { t } = useTranslation();
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-baseline gap-2 min-w-0">
        <span className="font-[var(--fw-semibold)] text-[var(--color-text)]">
          {patient.honorific ? `${patient.honorific} ` : ""}
          {patient.name}
        </span>
        <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
          {patient.ageDisplay} / {t(`patientBanner.sexShort.${patient.sex}`)}
        </span>
      </div>
      <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
        {t("patientBanner.uhid")} {patient.uhid}
        {patient.bed ? ` · ${patient.bed}` : ""}
      </span>
    </div>
  );
}
