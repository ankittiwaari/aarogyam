import { FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Skeleton } from "../../components/ui/Skeleton";
import { StatusPill } from "../../components/ui/StatusPill";
import { formatIndianDate, formatTimeShort } from "../../lib/format";
import { DISPOSITION_META, lengthOfStayDays } from "./dischargeDisposition";
import type { DischargeRecord } from "./types";

type DischargeHistoryTableProps = {
  records: DischargeRecord[];
  isLoading?: boolean;
  onView: (record: DischargeRecord) => void;
};

const COL_COUNT = 8;
const SKELETON_ROWS = 6;

export function DischargeHistoryTable({
  records,
  isLoading = false,
  onView,
}: DischargeHistoryTableProps) {
  const { t } = useTranslation();

  return (
    <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
      <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr className="bg-[var(--color-surface-2)]">
            <Th className="text-left sticky left-0 bg-[var(--color-surface-2)] z-[1] min-w-[200px]">
              {t("discharge.history.col.patient")}
            </Th>
            <Th className="text-left">{t("discharge.history.col.wardBed")}</Th>
            <Th className="text-left">{t("discharge.history.col.admitted")}</Th>
            <Th className="text-left">{t("discharge.history.col.discharged")}</Th>
            <Th className="text-right">{t("discharge.history.col.los")}</Th>
            <Th className="text-left min-w-[200px] max-w-[320px]">
              {t("discharge.history.col.diagnosis")}
            </Th>
            <Th className="text-left">{t("discharge.history.col.disposition")}</Th>
            <th scope="col" className="px-3 py-2">
              <span className="sr-only">{t("discharge.history.col.actions")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {isLoading
            ? Array.from({ length: SKELETON_ROWS }).map((_, i) => (
                <tr key={i} className="border-t border-[var(--color-border)]">
                  {Array.from({ length: COL_COUNT }).map((__, c) => (
                    <td key={c} className="px-3 py-2.5">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  ))}
                </tr>
              ))
            : records.map((record) => {
                const meta = DISPOSITION_META[record.disposition];
                const los = lengthOfStayDays(
                  record.admittedAt,
                  record.dischargedAt,
                );
                return (
                  <tr
                    key={record.id}
                    className="border-t border-[var(--color-border)] hover:bg-[var(--color-surface-2)]"
                  >
                    <th
                      scope="row"
                      className="text-left px-3 py-2.5 sticky left-0 bg-[var(--color-surface)] z-[1] border-r border-[var(--color-border)] font-[var(--fw-regular)]"
                    >
                      <span className="block font-[var(--fw-semibold)] text-[var(--color-text)]">
                        {record.name}
                      </span>
                      <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                        {record.mrn} · {record.age}Y / {record.sex}
                      </span>
                    </th>
                    <td className="px-3 py-2.5 text-[var(--color-text-secondary)] whitespace-nowrap">
                      {record.ward}
                      <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                        {record.bed}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[var(--color-text-secondary)] tabular-nums whitespace-nowrap">
                      {formatIndianDate(record.admittedAt)}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--color-text)] tabular-nums whitespace-nowrap">
                      {formatIndianDate(record.dischargedAt)}
                      <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                        {formatTimeShort(record.dischargedAt)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right text-[var(--color-text)] tabular-nums whitespace-nowrap">
                      {t("discharge.history.los", { days: los })}
                    </td>
                    {/* Diagnosis is clinical — wrap, never truncate (§6). */}
                    <td className="px-3 py-2.5 text-[var(--color-text)] min-w-[200px] max-w-[320px] whitespace-normal">
                      {record.summary.primaryDiagnosis}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusPill kind={meta.kind} label={t(meta.labelKey)} />
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <Button
                        variant="ghost"
                        size="sm"
                        leadingIcon={
                          <FileText className="w-[var(--icon)] h-[var(--icon)]" />
                        }
                        aria-label={t("discharge.history.viewAria", {
                          name: record.name,
                        })}
                        onClick={() => onView(record)}
                      >
                        {t("discharge.history.view")}
                      </Button>
                    </td>
                  </tr>
                );
              })}
        </tbody>
      </table>
    </div>
  );
}

function Th({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      scope="col"
      className={`font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 whitespace-nowrap ${className ?? ""}`}
    >
      {children}
    </th>
  );
}
