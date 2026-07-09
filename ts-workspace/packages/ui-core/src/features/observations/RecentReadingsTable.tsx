import { useTranslation } from "react-i18next";
import { News2Badge } from "../../components/patterns/News2Badge";
import { EmptyState } from "../../components/ui/EmptyState";
import { formatIsoDateTime } from "../../lib/format";
import { computeNews2, type VitalsReading } from "../../lib/vitals";

const COLUMNS = [
  { key: "temp", labelKey: "vitals.fields.temp", unit: "°C" },
  { key: "heartRate", labelKey: "vitals.fields.heartRate", unit: "bpm" },
  { key: "respRate", labelKey: "vitals.fields.respRate", unit: "/min" },
  { key: "bp", labelKey: "vitals.fields.bp", unit: "mmHg" },
  { key: "spo2", labelKey: "vitals.fields.spo2", unit: "%" },
  { key: "consciousness", labelKey: "vitals.fields.avpu", unit: "" },
  { key: "painScore", labelKey: "vitals.fields.painScore", unit: "/10" },
] as const;

function cellValue(reading: VitalsReading, key: string): string {
  switch (key) {
    case "temp":
      return reading.temp != null ? String(reading.temp) : "—";
    case "heartRate":
      return reading.heartRate != null ? String(reading.heartRate) : "—";
    case "respRate":
      return reading.respRate != null ? String(reading.respRate) : "—";
    case "bp":
      return reading.systolic != null && reading.diastolic != null
        ? `${reading.systolic}/${reading.diastolic}`
        : "—";
    case "spo2":
      return reading.spo2 != null ? String(reading.spo2) : "—";
    case "consciousness":
      return reading.consciousness ?? "—";
    case "painScore":
      return reading.painScore != null ? String(reading.painScore) : "—";
    default:
      return "—";
  }
}

// Flowsheet of recent observation sets, newest first, with the NEWS2 recomputed
// for each set so a trend is visible at a glance.
export function RecentReadingsTable({ readings }: { readings: VitalsReading[] }) {
  const { t } = useTranslation();

  if (readings.length === 0) {
    return (
      <div className="border border-[var(--color-border)] rounded-[var(--radius-lg)]">
        <EmptyState
          title={t("observations.flowsheet.emptyTitle")}
          description={t("observations.flowsheet.emptyBody")}
        />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
      <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr className="bg-[var(--color-surface-2)]">
            <th
              scope="col"
              className="text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 sticky left-0 bg-[var(--color-surface-2)] z-[1] min-w-[150px]"
            >
              {t("observations.flowsheet.time")}
            </th>
            <th scope="col" className="text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 min-w-[150px]">
              {t("observations.flowsheet.news")}
            </th>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                scope="col"
                className="text-center font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 min-w-[80px]"
              >
                <span>{t(col.labelKey)}</span>
                {col.unit && (
                  <span className="block text-[length:var(--font-size-xs)] font-[var(--fw-regular)] text-[var(--color-text-muted)]">
                    {col.unit}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {readings.map((reading) => (
            <tr key={reading.id} className="border-t border-[var(--color-border)] align-top">
              <th
                scope="row"
                className="text-left px-3 py-2 sticky left-0 bg-[var(--color-surface)] z-[1] border-r border-[var(--color-border)] font-[var(--fw-regular)]"
              >
                <span className="block text-[var(--color-text)] tabular-nums">
                  {formatIsoDateTime(reading.recordedAt)}
                </span>
                <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                  {reading.recordedBy}
                </span>
                {reading.notes && (
                  <span className="block mt-1 text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
                    {reading.notes}
                  </span>
                )}
              </th>
              <td className="px-3 py-2">
                <News2Badge result={computeNews2(reading)} />
              </td>
              {COLUMNS.map((col) => {
                const value = cellValue(reading, col.key);
                const showO2 = col.key === "spo2" && reading.onOxygen;
                return (
                  <td
                    key={col.key}
                    className="px-3 py-2 text-center tabular-nums text-[var(--color-text)] border-l border-[var(--color-border)]"
                  >
                    {value}
                    {showO2 && (
                      <span className="block text-[length:10px] uppercase tracking-wide text-[var(--color-caution)]">
                        {t("vitals.onOxygenShort")}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
