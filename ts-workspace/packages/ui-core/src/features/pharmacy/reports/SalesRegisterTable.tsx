import { useTranslation } from "react-i18next";
import { formatINR, formatINRExact, formatIsoDateTime } from "../../../lib/format";
import { gstBreakupOf } from "../stockStatus";
import { PAYMENT_MODE_META, type SaleRecord } from "../types";

type SalesRegisterTableProps = {
  sales: SaleRecord[];
};

// Bill-by-bill register for the selected period, newest first. Every figure here
// reconciles with the KPI band and GST summary above it.
export function SalesRegisterTable({ sales }: SalesRegisterTableProps) {
  const { t } = useTranslation();

  return (
    <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
      <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr className="bg-[var(--color-surface-2)] text-left">
            <Th>{t("pharmacy.reports.register.invoice")}</Th>
            <Th>{t("pharmacy.reports.register.when")}</Th>
            <Th className="min-w-[160px]">{t("pharmacy.reports.register.customer")}</Th>
            <Th>{t("pharmacy.reports.register.payment")}</Th>
            <Th className="text-right">{t("pharmacy.reports.register.gst")}</Th>
            <Th className="text-right">{t("pharmacy.reports.register.total")}</Th>
          </tr>
        </thead>
        <tbody>
          {sales.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-3 py-8 text-center text-[var(--color-text-secondary)]">
                {t("pharmacy.reports.register.empty")}
              </td>
            </tr>
          ) : (
            sales.map((sale) => {
              const name = sale.customerName ?? sale.patientName;
              const gst =
                sale.gstAmount ?? gstBreakupOf(sale.lines, sale.discountPct ?? 0).gstAmount;
              return (
                <tr key={sale.id} className="border-t border-[var(--color-border)] hover:bg-[var(--color-surface-2)]">
                  <th scope="row" className="text-left px-3 py-2.5 font-[var(--fw-semibold)] text-[var(--color-text)] tabular-nums whitespace-nowrap">
                    {sale.invoiceNo}
                  </th>
                  <td className="px-3 py-2.5 text-[var(--color-text-secondary)] tabular-nums whitespace-nowrap">
                    {formatIsoDateTime(sale.date)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-normal">
                    {name ? (
                      <>
                        <span className="text-[var(--color-text)]">{name}</span>
                        {sale.mrn && (
                          <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                            {t("pharmacy.patients.mrn", { mrn: sale.mrn })}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-[var(--color-text-muted)]">
                        {t("pharmacy.reports.register.walkIn")}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[var(--color-text-secondary)] whitespace-nowrap">
                    {sale.paymentMode ? t(PAYMENT_MODE_META[sale.paymentMode].labelKey) : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                    {formatINRExact(gst)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap font-[var(--fw-medium)] text-[var(--color-text)]">
                    {formatINR(sale.total)}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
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
