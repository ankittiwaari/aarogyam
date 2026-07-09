import { Activity, FileText, MessageSquareText, Pill, Stethoscope } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { News2Badge } from "../../components/patterns/News2Badge";
import { formatIsoDateTime } from "../../lib/format";
import { computeNews2, type VitalsReading } from "../../lib/vitals";
import { ChartCard, DefItem } from "./ChartCard";
import {
  OrderPriorityBadge,
  OrderStatusBadge,
  ProblemStatusBadge,
} from "./badges";
import { ORDER_CATEGORY_ICON } from "./orderCategory";
import type { ChartData } from "./types";

type VisitSummaryTabProps = {
  chart: ChartData;
  onNavigate: (tab: string) => void;
};

export function VisitSummaryTab({ chart, onNavigate }: VisitSummaryTabProps) {
  const { t } = useTranslation();
  const latestVitals = chart.vitals[chart.vitals.length - 1];

  const activeProblems = chart.problems.filter((p) => p.status !== "resolved");
  const activeOrders = chart.orders.filter(
    (o) => o.status === "active" || o.status === "in_progress",
  );
  const activeRx = chart.prescriptions.filter((p) => p.status === "active");
  const latestNote = [...chart.notes].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )[0];

  return (
    <div className="flex flex-col gap-[var(--space-section)]">
      {/* Chief complaint — never truncated. */}
      <ChartCard
        title={t("emr.summary.chiefComplaint")}
        icon={<Stethoscope className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-primary)]" />}
      >
        <p className="text-[length:var(--font-size-body)] text-[var(--color-text)] leading-[var(--lh-normal)]">
          {chart.patient.chiefComplaint}
        </p>
      </ChartCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--space-section)]">
        {/* Latest vitals */}
        <ChartCard
          title={t("emr.summary.latestVitals")}
          icon={<Activity className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-primary)]" />}
          action={latestVitals && <News2Badge result={computeNews2(latestVitals)} />}
        >
          {latestVitals ? (
            <VitalsSnapshot reading={latestVitals} />
          ) : (
            <EmptyState title={t("emr.summary.noVitals")} />
          )}
        </ChartCard>

        {/* Active problems */}
        <ChartCard
          title={t("emr.summary.activeProblems")}
          icon={<Stethoscope className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-primary)]" />}
          action={
            <Button size="sm" variant="ghost" onClick={() => onNavigate("problems")}>
              {t("emr.summary.manage")}
            </Button>
          }
        >
          {activeProblems.length > 0 ? (
            <ul className="flex flex-col divide-y divide-[var(--color-border)] -my-1">
              {activeProblems.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="flex items-center gap-2 text-[length:var(--font-size-sm)] text-[var(--color-text)]">
                      {p.isPrimary && (
                        <span className="text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] text-[var(--color-primary)] uppercase">
                          {t("emr.problems.primary")}
                        </span>
                      )}
                      <span className="font-[var(--fw-medium)]">{p.name}</span>
                    </span>
                    <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                      {p.code}
                    </span>
                  </div>
                  <ProblemStatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={t("emr.summary.noProblems")} />
          )}
        </ChartCard>

        {/* Active orders */}
        <ChartCard
          title={t("emr.summary.activeOrders")}
          icon={<FileText className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-primary)]" />}
          action={
            <Button size="sm" variant="ghost" onClick={() => onNavigate("orders")}>
              {t("emr.summary.viewAll")}
            </Button>
          }
        >
          {activeOrders.length > 0 ? (
            <ul className="flex flex-col divide-y divide-[var(--color-border)] -my-1">
              {activeOrders.map((o) => {
                const Icon = ORDER_CATEGORY_ICON[o.category];
                return (
                  <li key={o.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="flex items-center gap-2 min-w-0 text-[length:var(--font-size-sm)] text-[var(--color-text)]">
                      <Icon
                        aria-label={t(`emr.orders.category.${o.category}`)}
                        className="w-4 h-4 shrink-0 text-[var(--color-text-muted)]"
                      />
                      <span className="font-[var(--fw-medium)] truncate">{o.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <OrderPriorityBadge priority={o.priority} />
                      <OrderStatusBadge status={o.status} />
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState title={t("emr.summary.noOrders")} />
          )}
        </ChartCard>

        {/* Active prescriptions */}
        <ChartCard
          title={t("emr.summary.activeRx")}
          icon={<Pill className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-primary)]" />}
          action={
            <Button size="sm" variant="ghost" onClick={() => onNavigate("prescriptions")}>
              {t("emr.summary.viewAll")}
            </Button>
          }
        >
          {activeRx.length > 0 ? (
            <ul className="flex flex-col divide-y divide-[var(--color-border)] -my-1">
              {activeRx.map((rx) => (
                <li key={rx.id} className="flex flex-col gap-0.5 py-2">
                  <span className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]">
                    {rx.drugName} {rx.strength}
                  </span>
                  <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] tabular-nums">
                    {rx.dose} · {t(`emr.rx.route.${rx.route}`)} ·{" "}
                    {t(`emr.rx.frequency.${rx.frequency}`)} · {rx.duration}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={t("emr.summary.noRx")} />
          )}
        </ChartCard>
      </div>

      {/* Latest note */}
      <ChartCard
        title={t("emr.summary.latestNote")}
        icon={<MessageSquareText className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-primary)]" />}
        action={
          <Button size="sm" variant="ghost" onClick={() => onNavigate("notes")}>
            {t("emr.summary.openNotes")}
          </Button>
        }
      >
        {latestNote ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]">
                {latestNote.title}
              </span>
              <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                {latestNote.authorName} · {formatIsoDateTime(latestNote.updatedAt)} ·{" "}
                {t(`emr.notes.status.${latestNote.status}`)}
              </span>
            </div>
            <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] whitespace-pre-line line-clamp-3">
              {latestNote.assessment || latestNote.plan || latestNote.subjective}
            </p>
          </div>
        ) : (
          <EmptyState title={t("emr.summary.noNotes")} />
        )}
      </ChartCard>
    </div>
  );
}

// Compact key-value grid of a single observation set, units explicit.
function VitalsSnapshot({ reading }: { reading: VitalsReading }) {
  const { t } = useTranslation();
  const items: Array<{ label: string; value: string | undefined }> = [
    { label: t("vitals.fields.temp"), value: fmt(reading.temp, "°C") },
    { label: t("vitals.fields.heartRate"), value: fmt(reading.heartRate, "bpm") },
    { label: t("vitals.fields.respRate"), value: fmt(reading.respRate, "/min") },
    {
      label: t("vitals.fields.bp"),
      value:
        reading.systolic != null && reading.diastolic != null
          ? `${reading.systolic}/${reading.diastolic} mmHg`
          : undefined,
    },
    {
      label: t("vitals.fields.spo2"),
      value:
        reading.spo2 != null
          ? `${reading.spo2}%${reading.onOxygen ? ` · ${t("vitals.onOxygenShort")}` : ""}`
          : undefined,
    },
    { label: t("vitals.fields.painScore"), value: fmt(reading.painScore, "/10") },
  ];

  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
        {items.map((it) => (
          <DefItem key={it.label} label={it.label}>
            <span className="tabular-nums font-[var(--fw-medium)]">
              {it.value ?? "—"}
            </span>
          </DefItem>
        ))}
      </dl>
      <p className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
        {t("emr.summary.recordedAt", { time: formatIsoDateTime(reading.recordedAt) })} ·{" "}
        {reading.recordedBy}
      </p>
    </div>
  );
}

function fmt(value: number | undefined, unit: string): string | undefined {
  return value == null ? undefined : `${value} ${unit}`;
}
