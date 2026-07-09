import { CalendarX2, IndianRupee, Landmark, Undo2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { KpiCard } from "../../../components/patterns/KpiCard";
import { Card } from "../../../components/ui/Card";
import { RadioGroup } from "../../../components/ui/RadioGroup";
import { formatINR, formatINRExact, formatIsoDateTime } from "../../../lib/format";
import { usePharmacyStore } from "../usePharmacyStore";
import { GstSummaryTable } from "./GstSummaryTable";
import {
  expiryRiskValueOf,
  gstSummaryOf,
  salesInRange,
  salesKpisOf,
  slowMoversOf,
  topMoversOf,
  REPORT_RANGES,
  type ReportRange,
} from "./reportSelectors";
import { SalesRegisterTable } from "./SalesRegisterTable";

// Owner's daily questions, in reading order: how much did we sell, how much GST
// do we owe, what is coming back, what is at expiry risk — then which products
// drive it, and the bill-by-bill register that reconciles with all of it.
export function ReportsPanel() {
  const { t } = useTranslation();
  const { sales, inventory, movements, isLoading } = usePharmacyStore();
  const [range, setRange] = useState<ReportRange>("today");

  const inRange = salesInRange(sales, range);
  const kpis = salesKpisOf(inRange);
  const gstRows = gstSummaryOf(inRange);
  const top = topMoversOf(inRange, inventory);
  const slow = slowMoversOf(inRange, inventory);
  const expiryRisk = expiryRiskValueOf(inventory);

  const rangeLabel: Record<ReportRange, string> = {
    today: t("pharmacy.reports.range.today"),
    "7d": t("pharmacy.reports.range.7d"),
    "30d": t("pharmacy.reports.range.30d"),
  };

  return (
    <div className="flex flex-col gap-[var(--space-section)]">
      <div className="flex flex-col gap-1.5">
        <span
          id="reports-range-label"
          className="block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]"
        >
          {t("pharmacy.reports.rangeLabel")}
        </span>
        <RadioGroup
          name="reports-range"
          value={range}
          onChange={setRange}
          describedBy="reports-range-label"
          options={REPORT_RANGES.map((r) => ({ value: r, label: rangeLabel[r] }))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label={t("pharmacy.reports.kpi.sales")}
          value={formatINR(kpis.total)}
          unit={t("pharmacy.reports.kpi.bills", { count: kpis.bills })}
          icon={IndianRupee}
          loading={isLoading}
        />
        <KpiCard
          label={t("pharmacy.reports.kpi.gst")}
          value={formatINRExact(kpis.gst)}
          icon={Landmark}
          loading={isLoading}
        />
        <KpiCard
          label={t("pharmacy.reports.kpi.returns")}
          value={formatINRExact(kpis.returnsValue)}
          icon={Undo2}
          loading={isLoading}
          status={
            kpis.returnsValue > 0
              ? { kind: "caution", label: t("pharmacy.reports.kpi.review") }
              : undefined
          }
        />
        <KpiCard
          label={t("pharmacy.reports.kpi.expiryRisk")}
          value={formatINR(expiryRisk)}
          icon={CalendarX2}
          loading={isLoading}
          status={
            expiryRisk > 0
              ? { kind: "caution", label: t("pharmacy.reports.kpi.review") }
              : undefined
          }
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        <section className="flex flex-col gap-2">
          <h3 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
            {t("pharmacy.reports.gstTitle")}
          </h3>
          <GstSummaryTable rows={gstRows} />
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
            {t("pharmacy.reports.moversTitle")}
          </h3>
          <Card className="p-4 flex flex-col gap-4">
            <MoverList
              heading={t("pharmacy.reports.topMovers")}
              empty={t("pharmacy.reports.noSales")}
              rows={top.map((m) => ({
                key: m.key,
                primary: m.genericName,
                secondary: m.brandName,
                figure: t("pharmacy.reports.soldQty", { qty: m.qty, unit: m.unit }),
                sub: formatINR(m.value),
              }))}
            />
            <MoverList
              heading={t("pharmacy.reports.slowMovers")}
              empty={t("pharmacy.reports.noSlow")}
              rows={slow.map((m) => ({
                key: m.key,
                primary: m.genericName,
                secondary: m.brandName,
                figure: t("pharmacy.reports.onShelf", { qty: m.stockQty, unit: m.unit }),
                sub: t("pharmacy.reports.valueStuck", { amount: formatINR(m.value) }),
              }))}
            />
          </Card>
        </section>
      </div>

      <section className="flex flex-col gap-2">
        <h3 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {t("pharmacy.reports.registerTitle")}
        </h3>
        <SalesRegisterTable sales={inRange} />
      </section>

      {/* Stock movement audit trail — transfers and manual adjustments. */}
      <section className="flex flex-col gap-2">
        <h3 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {t("pharmacy.reports.movementsTitle")}
        </h3>
        {movements.length === 0 ? (
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
            {t("pharmacy.reports.noMovements")}
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-[var(--color-border)] border border-[var(--color-border)] rounded-[var(--radius-lg)] bg-[var(--color-surface)]">
            {movements.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                <div className="min-w-0">
                  <span className="block text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)] whitespace-normal">
                    {m.itemName}
                  </span>
                  <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
                    {t("pharmacy.reports.movementRoute", { from: m.fromStore, to: m.toStore })}
                    {" · "}
                    {m.reason}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="block text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text)]">
                    {t("pharmacy.reports.movementQty", { qty: m.qty })}
                  </span>
                  <span className="block text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-muted)]">
                    {formatIsoDateTime(m.at)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

type MoverListRow = {
  key: string;
  primary: string;
  secondary: string;
  figure: string;
  sub: string;
};

function MoverList({
  heading,
  empty,
  rows,
}: {
  heading: string;
  empty: string;
  rows: MoverListRow[];
}) {
  return (
    <div>
      <h4 className="text-[length:var(--font-size-xs)] font-[var(--fw-medium)] text-[var(--color-text-secondary)] uppercase tracking-wide mb-1.5">
        {heading}
      </h4>
      {rows.length === 0 ? (
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          {empty}
        </p>
      ) : (
        <ol className="flex flex-col divide-y divide-[var(--color-border)]">
          {rows.map((r) => (
            <li key={r.key} className="flex items-center justify-between gap-3 py-1.5">
              <div className="min-w-0">
                <span className="block text-[length:var(--font-size-sm)] text-[var(--color-text)] whitespace-normal">
                  {r.primary}
                </span>
                <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                  {r.secondary}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="block text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text)]">
                  {r.figure}
                </span>
                <span className="block text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-muted)]">
                  {r.sub}
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
