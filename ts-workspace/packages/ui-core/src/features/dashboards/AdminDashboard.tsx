import {
  Activity,
  BedDouble,
  ClipboardCheck,
  IndianRupee,
  LogOut,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { KpiCard } from "../../components/patterns/KpiCard";
import { PageHeader } from "../../components/patterns/PageHeader";
import { getToken } from "../../lib/chartTokens";
import { cn } from "../../lib/cn";
import { formatINR, formatTimeShort } from "../../lib/format";
import {
  useAdminDashboardData,
  type AdminRange,
} from "./useAdminDashboardData";

const RANGES: AdminRange[] = ["today", "week", "month"];

export function AdminDashboard() {
  const { t } = useTranslation();
  const [range, setRange] = useState<AdminRange>("today");
  const [updatedAt] = useState(() => new Date());
  const { data, isLoading } = useAdminDashboardData(range);

  // No real drilldown targets yet — log so the click handler proves wiring.
  const drillTo = (key: string) => () => console.log("drill", key, range);

  const occupancyStatus =
    data.occupancyPct >= 90
      ? ("critical" as const)
      : data.occupancyPct >= 80
        ? ("caution" as const)
        : ("stable" as const);
  const tpaStatus =
    data.tpaPending >= 20
      ? ("critical" as const)
      : data.tpaPending >= 10
        ? ("caution" as const)
        : ("stable" as const);

  return (
    <>
      <PageHeader
        title={t("dashboard.admin.title")}
        subtitle={t("dashboard.admin.subtitle")}
        actions={
          <div className="flex items-center gap-3">
            <RangeToggle range={range} onChange={setRange} />
            <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
              {t("common.updated")} {formatTimeShort(updatedAt)}
            </span>
          </div>
        }
      />

      <section
        aria-label={t("dashboard.admin.title")}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
      >
        <KpiCard
          label={t("dashboard.admin.kpi.occupancy")}
          value={data.occupancyPct}
          unit={t("dashboard.admin.kpi.occupancyUnit")}
          icon={BedDouble}
          status={{
            kind: occupancyStatus,
            label: t(`dashboard.admin.status.${occupancyStatus}`),
          }}
          loading={isLoading}
          onClick={drillTo("occupancy")}
        />
        <KpiCard
          label={t("dashboard.admin.kpi.admissions")}
          value={data.admissionsToday}
          icon={Activity}
          trend={{
            direction: data.admissionsDelta >= 0 ? "up" : "down",
            delta: `${data.admissionsDelta >= 0 ? "+" : ""}${data.admissionsDelta}`,
            goodWhen: "up",
            caption: t("dashboard.admin.kpi.vsYesterday"),
          }}
          loading={isLoading}
          onClick={drillTo("admissions")}
        />
        <KpiCard
          label={t("dashboard.admin.kpi.discharges")}
          value={data.dischargesToday}
          icon={LogOut}
          trend={{
            direction: data.dischargesDelta >= 0 ? "up" : "down",
            delta: `${data.dischargesDelta >= 0 ? "+" : ""}${data.dischargesDelta}`,
            goodWhen: "up",
            caption: t("dashboard.admin.kpi.vsYesterday"),
          }}
          loading={isLoading}
          onClick={drillTo("discharges")}
        />
        <KpiCard
          label={t("dashboard.admin.kpi.revenue")}
          value={formatINR(data.revenueToday)}
          icon={IndianRupee}
          trend={{
            direction: data.revenueDelta >= 0 ? "up" : "down",
            delta: `${data.revenueDelta >= 0 ? "+" : ""}${data.revenueDelta}%`,
            goodWhen: "up",
            caption: t("dashboard.admin.kpi.vsYesterday"),
          }}
          loading={isLoading}
          onClick={drillTo("revenue")}
        />
        <KpiCard
          label={t("dashboard.admin.kpi.alos")}
          value={data.alosDays.toFixed(1)}
          unit={t("dashboard.admin.kpi.alosUnit")}
          icon={TrendingUp}
          loading={isLoading}
          onClick={drillTo("alos")}
        />
        <KpiCard
          label={t("dashboard.admin.kpi.tpaPending")}
          value={data.tpaPending}
          icon={ClipboardCheck}
          status={{
            kind: tpaStatus,
            label: t(`dashboard.admin.status.${tpaStatus}`),
          }}
          loading={isLoading}
          onClick={drillTo("tpa")}
        />
      </section>

      <section className="mt-[var(--space-section)] grid grid-cols-1 lg:grid-cols-2 gap-4">
        <FlowChartCard data={data.flow14d} />
        <RevenueChartCard data={data.revenueByDept} />
      </section>
    </>
  );
}

function RangeToggle({
  range,
  onChange,
}: {
  range: AdminRange;
  onChange: (next: AdminRange) => void;
}) {
  const { t } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t("dashboard.admin.title")}
      className="inline-flex gap-1"
    >
      {RANGES.map((r) => {
        const active = r === range;
        return (
          <Button
            key={r}
            type="button"
            size="sm"
            variant={active ? "primary" : "ghost"}
            aria-pressed={active}
            onClick={() => onChange(r)}
          >
            {t(`dashboard.admin.range.${r}`)}
          </Button>
        );
      })}
    </div>
  );
}

function FlowChartCard({
  data,
}: {
  data: { date: string; admissions: number; discharges: number }[];
}) {
  const { t } = useTranslation();
  const stroke = getToken("--color-border");
  const text = getToken("--color-text-muted");
  const admissions = getToken("--color-primary");
  const discharges = getToken("--color-success");
  const surface = getToken("--color-surface");

  return (
    <Card className="p-4">
      <ChartHeading
        title={t("dashboard.admin.charts.flow")}
        empty={data.length === 0}
        emptyLabel={t("dashboard.admin.charts.noData")}
      />
      {data.length > 0 && (
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid stroke={stroke} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                stroke={text}
                tick={{ fill: text, fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke }}
              />
              <YAxis
                stroke={text}
                tick={{ fill: text, fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke }}
                width={32}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: surface,
                  border: `1px solid ${stroke}`,
                  borderRadius: 6,
                  fontSize: 12,
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: 12, color: text }}
                iconType="circle"
              />
              <Line
                type="monotone"
                dataKey="admissions"
                name={t("dashboard.admin.charts.admissions")}
                stroke={admissions}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="discharges"
                name={t("dashboard.admin.charts.discharges")}
                stroke={discharges}
                strokeWidth={2}
                strokeDasharray="4 3"
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}

function RevenueChartCard({ data }: { data: { dept: string; revenue: number }[] }) {
  const { t } = useTranslation();
  const stroke = getToken("--color-border");
  const text = getToken("--color-text-muted");
  const bar = getToken("--color-primary");
  const surface = getToken("--color-surface");

  return (
    <Card className="p-4">
      <ChartHeading
        title={t("dashboard.admin.charts.revenueByDept")}
        empty={data.length === 0}
        emptyLabel={t("dashboard.admin.charts.noData")}
      />
      {data.length > 0 && (
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid stroke={stroke} strokeDasharray="3 3" />
              <XAxis
                dataKey="dept"
                stroke={text}
                tick={{ fill: text, fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke }}
              />
              <YAxis
                stroke={text}
                tick={{ fill: text, fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke }}
                width={56}
                tickFormatter={(v: number) =>
                  v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${v}`
                }
              />
              <Tooltip
                cursor={{ fill: "var(--color-surface-2)" }}
                contentStyle={{
                  backgroundColor: surface,
                  border: `1px solid ${stroke}`,
                  borderRadius: 6,
                  fontSize: 12,
                }}
                formatter={(value) => formatINR(Number(value))}
              />
              <Bar dataKey="revenue" fill={bar} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}

function ChartHeading({
  title,
  empty,
  emptyLabel,
}: {
  title: string;
  empty: boolean;
  emptyLabel: string;
}) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-2")}>
      <h2 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
        {title}
      </h2>
      {empty && (
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
          {emptyLabel}
        </span>
      )}
    </div>
  );
}
