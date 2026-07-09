import { SquareActivity } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { cn } from "../../lib/cn";
import { PatientAlertBadges } from "./PatientAlertBadges";
import type { Patient, VitalsLog } from "./types";

const COLUMNS = [
  { key: "temp", labelKey: "vitals.fields.temp", unit: "°C" },
  { key: "bp", labelKey: "vitals.fields.bp", unit: "mmHg" },
  { key: "heartRate", labelKey: "vitals.fields.heartRate", unit: "bpm" },
  { key: "spo2", labelKey: "vitals.fields.spo2", unit: "%" },
] as const;

function value(log: VitalsLog | undefined, key: string): string {
  if (!log) return "—";
  switch (key) {
    case "temp":
      return log.temp || "—";
    case "bp":
      return log.bpSystolic && log.bpDiastolic
        ? `${log.bpSystolic}/${log.bpDiastolic}`
        : "—";
    case "heartRate":
      return log.heartRate || "—";
    case "spo2":
      return log.spo2 || "—";
    default:
      return "—";
  }
}

type WardVitalsGlanceProps = {
  patients: Patient[];
  vitals: VitalsLog[];
};

// Read-only ward vitals overview, most-urgent first. Actual capture happens on
// the single Observations screen — each row launches it for that patient, so the
// ward has one place to record/review observations (no duplicate editable grid).
export function WardVitalsGlance({ patients, vitals }: WardVitalsGlanceProps) {
  const { t } = useTranslation();
  const byPatient = new Map(vitals.map((v) => [v.patientId, v]));
  const sorted = [...patients].sort((a, b) => b.newsScore - a.newsScore);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
        {t("nursing.vitals.glanceHint")}
      </p>
      <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
        <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
          <thead>
            <tr className="bg-[var(--color-surface-2)]">
              <th
                scope="col"
                className="text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 sticky left-0 bg-[var(--color-surface-2)] z-[1] min-w-[240px]"
              >
                {t("nursing.vitals.patient")}
              </th>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className="text-center font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 min-w-[90px]"
                >
                  <span>{t(col.labelKey)}</span>
                  <span className="block text-[length:var(--font-size-xs)] font-[var(--fw-regular)] text-[var(--color-text-muted)]">
                    {col.unit}
                  </span>
                </th>
              ))}
              <th
                scope="col"
                className="text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2"
              >
                {t("nursing.vitals.action")}
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((patient) => {
              const log = byPatient.get(patient.id);
              return (
                <tr key={patient.id} className="border-t border-[var(--color-border)]">
                  <th
                    scope="row"
                    className="text-left px-3 py-2 sticky left-0 bg-[var(--color-surface)] z-[1] border-r border-[var(--color-border)] font-[var(--fw-regular)]"
                  >
                    <PatientAlertBadges patient={patient} showBed />
                  </th>
                  {COLUMNS.map((col) => (
                    <td
                      key={col.key}
                      className="px-3 py-2 text-center tabular-nums text-[var(--color-text)] border-l border-[var(--color-border)]"
                    >
                      {value(log, col.key)}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right">
                    <Link
                      to={`/observations?patient=${patient.id}`}
                      aria-label={t("nursing.vitals.recordAria", { name: patient.name })}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 min-h-[var(--tap-min)] rounded-[var(--radius-md)]",
                        "border border-[var(--color-border-strong)] bg-[var(--color-surface)]",
                        "text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]",
                        "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                        "hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                      )}
                    >
                      <SquareActivity className="w-[var(--icon)] h-[var(--icon)]" aria-hidden />
                      {t("nursing.vitals.record")}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
