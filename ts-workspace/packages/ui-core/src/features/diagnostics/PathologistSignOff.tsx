import { ChevronDown, FileCheck2, PenLine, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { EmptyState } from "../../components/ui/EmptyState";
import { cn } from "../../lib/cn";
import { ANALYTES, analytesForPanel, flagFor } from "./panels";
import { LabResultTable } from "./LabResultTable";
import type { LabReportRow, LabSample } from "./types";

// Build display rows from entered results for the read-only preview.
function previewRows(sample: LabSample): LabReportRow[] {
  const rows: LabReportRow[] = [];
  for (const analyteId of analytesForPanel(sample.panelId)) {
    const value = sample.results[analyteId];
    if (value === undefined) continue;
    const { unit, low, high } = ANALYTES[analyteId];
    rows.push({ analyteId, value, unit, low, high, flag: flagFor(value, analyteId) });
  }
  return rows;
}

type PathologistSignOffProps = {
  samples: LabSample[]; // TO_VERIFY
  completed: LabSample[]; // COMPLETED (with reportId)
  onSignOff: (sampleId: string) => void;
  onViewReport: (reportId: string) => void;
};

// PART A.4 — Pathologist sign-off. Split screen: worklist (left) and a read-only
// result preview (right) with a confirmed "Approve & Sign".
export function PathologistSignOff({
  samples,
  completed,
  onSignOff,
  onViewReport,
}: PathologistSignOffProps) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const selected = samples.find((s) => s.id === selectedId) ?? samples[0];

  function confirmSign() {
    if (!selected) return;
    onSignOff(selected.id);
    setConfirmOpen(false);
  }

  return (
    <div className="flex flex-col gap-[var(--space-section)]">
      <div className="grid grid-cols-12 gap-[var(--space-section)] items-start">
        {/* Worklist */}
        <div className="col-span-12 lg:col-span-4">
          <h3 className="mb-2 text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
            {t("diagnostics.lab.signoff.worklist", { count: samples.length })}
          </h3>
          {samples.length === 0 ? (
            <EmptyState
              icon={<FileCheck2 className="w-8 h-8" />}
              title={t("diagnostics.lab.signoff.emptyTitle")}
              description={t("diagnostics.lab.signoff.emptyBody")}
            />
          ) : (
            <ul className="flex flex-col gap-1">
              {samples.map((sample) => {
                const isSelected = sample.id === selected?.id;
                const abnormal = previewRows(sample).some((r) => r.flag !== "normal");
                return (
                  <li key={sample.id}>
                    <button
                      type="button"
                      aria-current={isSelected || undefined}
                      onClick={() => setSelectedId(sample.id)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-[var(--radius-md)] border min-h-[var(--tap-min)]",
                        "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                        "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                        isSelected
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-2)]",
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-[var(--fw-medium)] text-[var(--color-text)] truncate">
                          {sample.patientName}
                        </span>
                        {abnormal && (
                          <span
                            className="shrink-0 text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] text-[var(--color-danger)]"
                            aria-label={t("diagnostics.lab.signoff.hasAbnormal")}
                          >
                            {t("diagnostics.lab.signoff.abnormalTag")}
                          </span>
                        )}
                      </span>
                      <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                        {sample.mrn} · {t(`diagnostics.panels.${sample.panelId}`)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Preview */}
        <div className="col-span-12 lg:col-span-8 min-w-0">
          {selected ? (
            <div className="flex flex-col gap-4">
              <header className="flex flex-col gap-0.5">
                <h3 className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
                  {selected.patientName}
                </h3>
                <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
                  {t("patientBanner.uhid")} {selected.mrn} · {t(`diagnostics.panels.${selected.panelId}`)} · {selected.barcode}
                </p>
              </header>

              <div className="border border-[var(--color-border)] rounded-[var(--radius-lg)] overflow-hidden">
                <LabResultTable rows={previewRows(selected)} />
              </div>

              <Button
                variant="primary"
                fullWidth
                leadingIcon={<ShieldCheck className="w-[var(--icon)] h-[var(--icon)]" />}
                onClick={() => setConfirmOpen(true)}
                className="h-[calc(var(--control-h)*1.4)] text-[length:var(--font-size-body)]"
              >
                {t("diagnostics.lab.signoff.approve")}
              </Button>
            </div>
          ) : (
            <EmptyState
              icon={<FileCheck2 className="w-8 h-8" />}
              title={t("diagnostics.lab.signoff.noSelectionTitle")}
              description={t("diagnostics.lab.signoff.noSelectionBody")}
            />
          )}
        </div>
      </div>

      <RecentlySigned completed={completed} onViewReport={onViewReport} />

      {/* Verify ≥2 identifiers before releasing a clinical report (§6). */}
      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("diagnostics.lab.signoff.confirmTitle")}
        description={selected ? t("diagnostics.lab.signoff.confirmConsequence") : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="primary"
              leadingIcon={<PenLine className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={confirmSign}
            >
              {t("diagnostics.lab.signoff.confirmAction")}
            </Button>
          </>
        }
      >
        {selected && (
          <div className="rounded-[var(--radius-md)] bg-[var(--color-surface-2)] px-3 py-2">
            <p className="font-[var(--fw-semibold)] text-[var(--color-text)]">{selected.patientName}</p>
            <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
              {t("patientBanner.uhid")} {selected.mrn} · {t(`diagnostics.panels.${selected.panelId}`)}
            </p>
          </div>
        )}
      </Dialog>
    </div>
  );
}

function RecentlySigned({
  completed,
  onViewReport,
}: {
  completed: LabSample[];
  onViewReport: (reportId: string) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  if (completed.length === 0) return null;

  return (
    <section className="border-t border-[var(--color-border)] pt-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
      >
        <ChevronDown className={cn("w-4 h-4 transition-transform duration-[var(--motion-fast)]", open && "rotate-180")} />
        <FileCheck2 className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-success)]" />
        {t("diagnostics.lab.signoff.recentlySigned", { count: completed.length })}
      </button>

      {open && (
        <ul className="mt-2 flex flex-col gap-1">
          {completed.map((sample) => (
            <li
              key={sample.id}
              className="flex items-center justify-between gap-3 px-3 py-2 rounded-[var(--radius-md)] bg-[var(--color-surface-2)]"
            >
              <span className="min-w-0">
                <span className="font-[var(--fw-medium)] text-[var(--color-text)]">{sample.patientName}</span>
                <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                  {" "}
                  · {sample.mrn} · {t(`diagnostics.panels.${sample.panelId}`)}
                </span>
              </span>
              {sample.reportId && (
                <Button variant="ghost" size="sm" onClick={() => onViewReport(sample.reportId!)}>
                  {t("diagnostics.viewer.viewReport")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
