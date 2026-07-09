import { useTranslation } from "react-i18next";
import { StatusPill } from "../../components/ui/StatusPill";
import { cn } from "../../lib/cn";
import { ANALYTES, referenceRangeLabel } from "./panels";
import { FLAG_LABEL_KEY, flagStatusKind } from "./diagnosticsStatus";
import type { LabReportRow } from "./types";

// Read-only analyte results table. Out-of-range values are shown in danger colour
// AND with a Low/High status pill (icon + text) — never colour alone (§6/§10).
// Clinical values, units and ranges are never truncated.
export function LabResultTable({ rows }: { rows: LabReportRow[] }) {
  const { t } = useTranslation();

  return (
    <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
      <thead>
        <tr className="border-b border-[var(--color-border-strong)]">
          <th scope="col" className="text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2">
            {t("diagnostics.lab.preview.test")}
          </th>
          <th scope="col" className="text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2">
            {t("diagnostics.lab.preview.result")}
          </th>
          <th scope="col" className="text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 whitespace-nowrap">
            {t("diagnostics.lab.preview.reference")}
          </th>
          <th scope="col" className="text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2">
            {t("diagnostics.lab.preview.flag")}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const abnormal = row.flag !== "normal";
          const decimals = ANALYTES[row.analyteId].decimals;
          return (
            <tr key={row.analyteId} className="border-b border-[var(--color-border)]">
              <th scope="row" className="text-left font-[var(--fw-medium)] text-[var(--color-text)] px-3 py-2">
                {t(`diagnostics.analytes.${row.analyteId}`)}
              </th>
              <td
                className={cn(
                  "px-3 py-2 text-right tabular-nums font-[var(--fw-semibold)] whitespace-nowrap",
                  abnormal ? "text-[var(--color-danger)]" : "text-[var(--color-text)]",
                )}
              >
                {row.value.toFixed(decimals)} {row.unit}
              </td>
              <td className="px-3 py-2 text-right tabular-nums text-[var(--color-text-secondary)] whitespace-nowrap">
                {referenceRangeLabel(row.analyteId)} {row.unit}
              </td>
              <td className="px-3 py-2">
                <StatusPill kind={flagStatusKind(row.flag)} label={t(FLAG_LABEL_KEY[row.flag])} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
