import { useTranslation } from "react-i18next";
import { formatINRExact } from "../../../lib/format";
import type { GstSlabRow } from "./reportSelectors";

type GstSummaryTableProps = {
  rows: GstSlabRow[];
};

// Slab-wise GST for the period — the figures a GSTR filing needs. CGST and SGST
// are shown separately because that is how they are paid.
export function GstSummaryTable({ rows }: GstSummaryTableProps) {
  const { t } = useTranslation();

  const totals = rows.reduce(
    (acc, r) => ({
      taxable: acc.taxable + r.taxable,
      cgst: acc.cgst + r.cgst,
      sgst: acc.sgst + r.sgst,
      tax: acc.tax + r.tax,
    }),
    { taxable: 0, cgst: 0, sgst: 0, tax: 0 },
  );

  return (
    <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
      <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr className="bg-[var(--color-surface-2)] text-left">
            <Th>{t("pharmacy.reports.gst.slab")}</Th>
            <Th className="text-right">{t("pharmacy.reports.gst.taxable")}</Th>
            <Th className="text-right">{t("pharmacy.reports.gst.cgst")}</Th>
            <Th className="text-right">{t("pharmacy.reports.gst.sgst")}</Th>
            <Th className="text-right">{t("pharmacy.reports.gst.total")}</Th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-3 py-8 text-center text-[var(--color-text-secondary)]">
                {t("pharmacy.reports.gst.empty")}
              </td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={r.ratePct} className="border-t border-[var(--color-border)]">
                <th scope="row" className="text-left px-3 py-2.5 font-[var(--fw-medium)] text-[var(--color-text)] whitespace-nowrap">
                  {t("pharmacy.reports.gst.rate", { pct: r.ratePct })}
                </th>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                  {formatINRExact(r.taxable)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                  {formatINRExact(r.cgst)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                  {formatINRExact(r.sgst)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                  {formatINRExact(r.tax)}
                </td>
              </tr>
            ))
          )}
        </tbody>
        {rows.length > 0 && (
          <tfoot>
            <tr className="border-t border-[var(--color-border-strong)] bg-[var(--color-surface-2)]">
              <th scope="row" className="text-left px-3 py-2.5 font-[var(--fw-semibold)] text-[var(--color-text)]">
                {t("pharmacy.reports.gst.totalRow")}
              </th>
              <td className="px-3 py-2.5 text-right tabular-nums font-[var(--fw-semibold)] whitespace-nowrap text-[var(--color-text)]">
                {formatINRExact(totals.taxable)}
              </td>
              <td className="px-3 py-2.5 text-right tabular-nums font-[var(--fw-semibold)] whitespace-nowrap text-[var(--color-text)]">
                {formatINRExact(totals.cgst)}
              </td>
              <td className="px-3 py-2.5 text-right tabular-nums font-[var(--fw-semibold)] whitespace-nowrap text-[var(--color-text)]">
                {formatINRExact(totals.sgst)}
              </td>
              <td className="px-3 py-2.5 text-right tabular-nums font-[var(--fw-semibold)] whitespace-nowrap text-[var(--color-text)]">
                {formatINRExact(totals.tax)}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={`font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 whitespace-nowrap ${className ?? ""}`}
    >
      {children}
    </th>
  );
}
