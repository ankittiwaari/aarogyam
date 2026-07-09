import { useTranslation } from "react-i18next";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card } from "../../components/ui/Card";
import { getToken } from "../../lib/chartTokens";
import { formatINR } from "../../lib/format";
import { PreAuthTracker } from "./PreAuthTracker";
import type {
  BillCategoryName,
  FinancialSummary,
  InsuranceStatus,
} from "./types";

const CATEGORY_KEY: Record<
  BillCategoryName,
  | "discharge.financials.categories.roomRent"
  | "discharge.financials.categories.pharmacy"
  | "discharge.financials.categories.diagnostics"
  | "discharge.financials.categories.doctorFees"
> = {
  "Room Rent": "discharge.financials.categories.roomRent",
  Pharmacy: "discharge.financials.categories.pharmacy",
  Diagnostics: "discharge.financials.categories.diagnostics",
  "Doctor Fees": "discharge.financials.categories.doctorFees",
};

const INSURANCE_COLOR: Record<InsuranceStatus, string> = {
  PENDING: "var(--color-pending)",
  APPROVED: "var(--color-success)",
  EXHAUSTED: "var(--color-danger)",
};

const INSURANCE_KEY: Record<
  InsuranceStatus,
  | "discharge.financials.insurance.pending"
  | "discharge.financials.insurance.approved"
  | "discharge.financials.insurance.exhausted"
> = {
  PENDING: "discharge.financials.insurance.pending",
  APPROVED: "discharge.financials.insurance.approved",
  EXHAUSTED: "discharge.financials.insurance.exhausted",
};

type FinancialWidgetProps = {
  summary: FinancialSummary;
  patientName: string;
};

export function FinancialWidget({ summary, patientName }: FinancialWidgetProps) {
  const { t } = useTranslation();
  const surface = getToken("--color-surface");
  const border = getToken("--color-border");

  const chartData = summary.breakdown.map((c) => ({
    name: t(CATEGORY_KEY[c.name]),
    value: c.amount,
    fill: getToken(c.colorCode),
  }));

  return (
    <Card className="p-5 flex flex-col gap-5 max-w-[420px]">
      {/* Running total */}
      <div className="flex flex-col gap-1">
        <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          {t("discharge.financials.runningBill")} · {patientName}
        </span>
        <span className="text-4xl font-[var(--fw-semibold)] text-[var(--color-text)] tabular-nums leading-[var(--lh-tight)]">
          {formatINR(summary.totalRunningBill)}
        </span>
        <span
          className="inline-flex items-center gap-1.5 self-start mt-1 px-2 py-0.5 rounded-[var(--radius-full)] text-[length:var(--font-size-xs)] font-[var(--fw-medium)]"
          style={{
            color: INSURANCE_COLOR[summary.insuranceStatus],
            backgroundColor: "var(--color-surface-2)",
          }}
        >
          {t("discharge.financials.insuranceLabel")}:{" "}
          {t(INSURANCE_KEY[summary.insuranceStatus])}
        </span>
      </div>

      {/* Donut chart */}
      <div>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={88}
                paddingAngle={2}
                stroke={surface}
                strokeWidth={2}
              >
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: surface,
                  border: `1px solid ${border}`,
                  borderRadius: 6,
                  fontSize: 12,
                }}
                formatter={(value) => formatINR(Number(value))}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Custom legend with exact amounts */}
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5">
          {summary.breakdown.map((c) => (
            <li
              key={c.name}
              className="flex items-center justify-between gap-2 text-[length:var(--font-size-xs)]"
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <span
                  aria-hidden
                  className="w-2.5 h-2.5 rounded-[var(--radius-sm)] shrink-0"
                  style={{ backgroundColor: getToken(c.colorCode) }}
                />
                <span className="text-[var(--color-text-secondary)] truncate">
                  {t(CATEGORY_KEY[c.name])}
                </span>
              </span>
              <span className="tabular-nums font-[var(--fw-medium)] text-[var(--color-text)] shrink-0">
                {formatINR(c.amount)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Pre-auth tracker */}
      <div className="pt-2 border-t border-[var(--color-border)]">
        <PreAuthTracker
          totalRunningBill={summary.totalRunningBill}
          insuranceApprovedAmount={summary.insuranceApprovedAmount}
        />
      </div>
    </Card>
  );
}
