import { Barcode, FlaskConical } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { formatIsoTime } from "../../lib/format";
import { LabStatusBadge } from "./StatusBadges";
import type { LabSample } from "./types";

type SampleCollectionTableProps = {
  samples: LabSample[];
  onCollect: (sample: LabSample) => void;
};

// PART A.2 — Sample collection & barcode worklist. Each row collects a sample and
// generates its barcode (the dashboard shows the confirmation toast).
export function SampleCollectionTable({ samples, onCollect }: SampleCollectionTableProps) {
  const { t } = useTranslation();

  if (samples.length === 0) {
    return (
      <EmptyState
        icon={<FlaskConical className="w-8 h-8" />}
        title={t("diagnostics.lab.collection.emptyTitle")}
        description={t("diagnostics.lab.collection.emptyBody")}
      />
    );
  }

  return (
    <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
      <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr className="bg-[var(--color-surface-2)]">
            <Th>{t("diagnostics.lab.col.patient")}</Th>
            <Th>{t("diagnostics.lab.col.uhid")}</Th>
            <Th>{t("diagnostics.lab.col.test")}</Th>
            <Th>{t("diagnostics.lab.col.ordered")}</Th>
            <Th>{t("diagnostics.lab.col.status")}</Th>
            <Th className="text-right">{t("diagnostics.lab.col.action")}</Th>
          </tr>
        </thead>
        <tbody>
          {samples.map((sample) => (
            <tr key={sample.id} className="border-t border-[var(--color-border)]">
              <th scope="row" className="text-left px-3 py-2 font-[var(--fw-medium)] text-[var(--color-text)]">
                {sample.patientName}
              </th>
              <td className="px-3 py-2 tabular-nums text-[var(--color-text-secondary)]">
                {sample.mrn}
              </td>
              <td className="px-3 py-2 text-[var(--color-text)]">
                {t(`diagnostics.panels.${sample.panelId}`)}
              </td>
              <td className="px-3 py-2 tabular-nums text-[var(--color-text-secondary)]">
                {formatIsoTime(sample.orderedAt)}
              </td>
              <td className="px-3 py-2">
                <LabStatusBadge status={sample.status} />
              </td>
              <td className="px-3 py-2 text-right">
                <Button
                  variant="primary"
                  size="sm"
                  leadingIcon={<Barcode className="w-[var(--icon)] h-[var(--icon)]" />}
                  onClick={() => onCollect(sample)}
                >
                  {t("diagnostics.lab.collection.action")}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={`text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 whitespace-nowrap ${className ?? ""}`}
    >
      {children}
    </th>
  );
}
