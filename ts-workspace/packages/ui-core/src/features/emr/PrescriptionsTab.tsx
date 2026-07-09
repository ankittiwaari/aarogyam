import { CircleStop, Pill, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { EmptyState } from "../../components/ui/EmptyState";
import { Textarea } from "../../components/ui/Textarea";
import { cn } from "../../lib/cn";
import { formatIsoDateTime } from "../../lib/format";
import { PrescriptionStatusBadge } from "./badges";
import { PrescriptionBuilderDrawer } from "./PrescriptionBuilderDrawer";
import type { ChartPatient, Prescription } from "./types";

const STOP_REASONS = ["completed", "adverse", "clinicalChange", "switched"] as const;

type PrescriptionsTabProps = {
  prescriptions: Prescription[];
  patient: ChartPatient;
  clinician: string;
  onAdd: (rx: Prescription) => void;
  onStop: (id: string, reason: string) => void;
  makeId: () => string;
};

export function PrescriptionsTab({
  prescriptions,
  patient,
  clinician,
  onAdd,
  onStop,
  makeId,
}: PrescriptionsTabProps) {
  const { t } = useTranslation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [stopping, setStopping] = useState<Prescription | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(false);

  const sorted = [...prescriptions].sort((a, b) => {
    const aActive = a.status === "active";
    const bActive = b.status === "active";
    if (aActive !== bActive) return aActive ? -1 : 1;
    return b.prescribedAt.localeCompare(a.prescribedAt);
  });

  function startStop(rx: Prescription) {
    setStopping(rx);
    setReason("");
    setReasonError(false);
  }
  function confirmStop() {
    if (reason.trim() === "") {
      setReasonError(true);
      return;
    }
    if (stopping) onStop(stopping.id, reason.trim());
    setStopping(null);
  }

  function sig(rx: Prescription): string {
    return [
      rx.dose,
      t(`emr.rx.route.${rx.route}`),
      t(`emr.rx.frequency.${rx.frequency}`),
      rx.duration,
    ]
      .filter(Boolean)
      .join(" · ");
  }

  return (
    <div className="flex flex-col gap-[var(--space-field)]">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          {t("emr.rx.activeCount", {
            count: prescriptions.filter((p) => p.status === "active").length,
          })}
        </p>
        <Button
          variant="primary"
          leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
          onClick={() => setDrawerOpen(true)}
        >
          {t("emr.rx.prescribe")}
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="border border-[var(--color-border)] rounded-[var(--radius-lg)]">
          <EmptyState
            icon={<Pill className="w-8 h-8" />}
            title={t("emr.rx.emptyTitle")}
            description={t("emr.rx.emptyBody")}
            action={
              <Button
                variant="primary"
                leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
                onClick={() => setDrawerOpen(true)}
              >
                {t("emr.rx.prescribe")}
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {sorted.map((rx) => {
            const stopped = rx.status !== "active";
            return (
              <li
                key={rx.id}
                className={cn(
                  "rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3",
                  "flex items-start justify-between gap-3",
                  stopped && "opacity-70",
                )}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] shrink-0">
                    <Pill className="w-4 h-4" aria-hidden />
                  </span>
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          "font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]",
                          stopped && "line-through",
                        )}
                      >
                        {rx.drugName} {rx.strength}
                      </span>
                      <PrescriptionStatusBadge status={rx.status} />
                    </span>
                    <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
                      {sig(rx)}
                    </span>
                    {rx.instructions && (
                      <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
                        {rx.instructions}
                      </span>
                    )}
                    <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                      {t("emr.rx.prescribedBy", {
                        by: rx.prescribedBy,
                        time: formatIsoDateTime(rx.prescribedAt),
                      })}
                    </span>
                    {stopped && rx.stopReason && (
                      <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
                        {t("emr.rx.stoppedReason", { reason: rx.stopReason })}
                      </span>
                    )}
                  </div>
                </div>
                {rx.status === "active" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    leadingIcon={<CircleStop className="w-[var(--icon)] h-[var(--icon)]" />}
                    onClick={() => startStop(rx)}
                    className="shrink-0 text-[var(--color-danger)]"
                  >
                    {t("emr.rx.stop")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {drawerOpen && (
        <PrescriptionBuilderDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          patient={patient}
          clinician={clinician}
          onAdd={onAdd}
          makeId={makeId}
        />
      )}

      {/* Stopping an active medication is a clinical change — confirm with a reason. */}
      <Dialog
        open={stopping !== null}
        onOpenChange={(o) => !o && setStopping(null)}
        title={t("emr.rx.stopTitle")}
        size="sm"
        dismissable={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setStopping(null)}>
              {t("emr.rx.keepMed")}
            </Button>
            <Button variant="danger" onClick={confirmStop}>
              {t("emr.rx.stopConfirm")}
            </Button>
          </>
        }
      >
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] mb-3">
          {t("emr.rx.stopBody", {
            drug: stopping?.drugName ?? "",
            patient: patient.name,
            uhid: patient.uhid,
          })}
        </p>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="stop-reason"
            className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]"
          >
            {t("emr.rx.reasonLabel")}
            <span aria-hidden className="ml-1 text-[var(--color-danger)]">*</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {STOP_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setReason(t(`emr.rx.reasons.${r}`));
                  setReasonError(false);
                }}
                className="px-2 py-1 rounded-[var(--radius-full)] border border-[var(--color-border-strong)] text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
              >
                {t(`emr.rx.reasons.${r}`)}
              </button>
            ))}
          </div>
          <Textarea
            id="stop-reason"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (reasonError) setReasonError(false);
            }}
            aria-invalid={reasonError || undefined}
            placeholder={t("emr.rx.reasonPlaceholder")}
          />
          {reasonError && (
            <p role="alert" className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]">
              {t("emr.rx.reasonRequired")}
            </p>
          )}
        </div>
      </Dialog>
    </div>
  );
}
