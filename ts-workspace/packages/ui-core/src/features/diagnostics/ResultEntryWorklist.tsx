import { ClipboardList } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { EmptyState } from "../../components/ui/EmptyState";
import { cn } from "../../lib/cn";
import { ResultEntryForm } from "./ResultEntryForm";
import type { AnalyteId } from "./panels";
import type { LabSample } from "./types";

type ResultEntryWorklistProps = {
  samples: LabSample[];
  onSubmitResults: (sampleId: string, values: Partial<Record<AnalyteId, number>>) => void;
};

// PART A.3 — Result entry. Master-detail: pick a collected sample on the left,
// enter its panel results on the right.
export function ResultEntryWorklist({ samples, onSubmitResults }: ResultEntryWorklistProps) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = samples.find((s) => s.id === selectedId) ?? samples[0];

  if (samples.length === 0 || !selected) {
    return (
      <EmptyState
        icon={<ClipboardList className="w-8 h-8" />}
        title={t("diagnostics.lab.entry.emptyTitle")}
        description={t("diagnostics.lab.entry.emptyBody")}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-[var(--space-section)] items-start">
      <ul className="flex flex-col gap-1" aria-label={t("diagnostics.lab.tabs.entry")}>
        {samples.map((sample) => {
          const isSelected = sample.id === selected.id;
          return (
            <li key={sample.id}>
              <button
                type="button"
                aria-current={isSelected || undefined}
                onClick={() => setSelectedId(sample.id)}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-[var(--radius-md)] border",
                  "min-h-[var(--tap-min)] transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                  "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                  isSelected
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-2)]",
                )}
              >
                <span className="block font-[var(--fw-medium)] text-[var(--color-text)] truncate">
                  {sample.patientName}
                </span>
                <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
                  {t(`diagnostics.panels.${sample.panelId}`)}
                </span>
                <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                  {sample.mrn} · {sample.barcode}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-3 min-w-0">
        <header className="flex flex-col gap-0.5">
          <h3 className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
            {selected.patientName}
          </h3>
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
            {t("patientBanner.uhid")} {selected.mrn} · {t(`diagnostics.panels.${selected.panelId}`)} · {selected.barcode}
          </p>
        </header>
        <ResultEntryForm
          key={selected.id}
          sample={selected}
          onSubmitResults={(values) => onSubmitResults(selected.id, values)}
        />
      </div>
    </div>
  );
}
