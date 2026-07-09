import { PenLine } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Drawer } from "../../components/ui/Drawer";
import { Textarea } from "../../components/ui/Textarea";
import type { DischargePatient, DischargeSummary } from "./types";

type SummaryDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: DischargePatient | null;
  summary: DischargeSummary | null;
  onSign: (patientId: string, hospitalCourse: string) => void;
  // When the summary is already signed, the drawer opens read-only for review
  // at the discharge step — no editing, no re-signing.
  readOnly?: boolean;
};

export function SummaryDrawer({
  open,
  onOpenChange,
  patient,
  summary,
  onSign,
  readOnly = false,
}: SummaryDrawerProps) {
  const { t } = useTranslation();
  const [hospitalCourse, setHospitalCourse] = useState("");
  const [confirming, setConfirming] = useState(false);
  // Track which summary the local edit state belongs to. When a different
  // summary opens, reset during render (React's recommended alternative to an
  // effect — no cascading render, no stale prefill).
  const [loadedId, setLoadedId] = useState<string | null>(null);

  if (summary && summary.patientId !== loadedId) {
    setLoadedId(summary.patientId);
    setHospitalCourse(summary.hospitalCourse);
    setConfirming(false);
  }

  if (!patient) return null;

  function handleSign() {
    if (!patient) return;
    onSign(patient.id, hospitalCourse);
    setConfirming(false);
  }

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title={t("discharge.summary.title")}
      description={`${patient.name} · ${patient.mrn} · ${patient.bed}`}
      footer={
        readOnly ? (
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        ) : confirming ? (
          // Inline confirm (avoids modal-on-drawer stacking). Names the patient
          // by ≥2 identifiers and the consequence before finalizing (§6).
          <div className="flex flex-col gap-2 w-full">
            <p className="text-[length:var(--font-size-sm)] text-[var(--color-text)]">
              {t("discharge.summary.confirmBody", {
                name: patient.name,
                mrn: patient.mrn,
              })}
            </p>
            <div className="flex items-center justify-end gap-2">
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                {t("common.cancel")}
              </Button>
              <Button
                variant="primary"
                leadingIcon={<PenLine className="w-[var(--icon)] h-[var(--icon)]" />}
                onClick={handleSign}
              >
                {t("discharge.summary.confirmSign")}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="primary"
              leadingIcon={<PenLine className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={() => setConfirming(true)}
            >
              {t("discharge.summary.signFinalize")}
            </Button>
          </>
        )
      }
    >
      {/* Document-like view */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] shadow-[var(--shadow-sm)] p-6 flex flex-col gap-5 max-w-[680px] mx-auto">
        <div className="text-center border-b border-[var(--color-border)] pb-3">
          <h3 className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
            {t("app.branch")}
          </h3>
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
            {t("discharge.summary.documentTitle")}
          </p>
        </div>

        <DocField label={t("discharge.summary.patient")}>
          <span className="font-[var(--fw-medium)]">{patient.name}</span>
          <span className="text-[var(--color-text-secondary)] tabular-nums ml-2">
            {patient.mrn} · {patient.bed}
          </span>
        </DocField>

        <DocField label={t("discharge.summary.primaryDiagnosis")}>
          {summary?.primaryDiagnosis ?? "—"}
        </DocField>

        {readOnly ? (
          <DocField label={t("discharge.summary.hospitalCourse")}>
            {summary?.hospitalCourse ?? "—"}
          </DocField>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="hospital-course"
              className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]"
            >
              {t("discharge.summary.hospitalCourse")}
            </label>
            <Textarea
              id="hospital-course"
              rows={6}
              value={hospitalCourse}
              onChange={(e) => setHospitalCourse(e.target.value)}
              placeholder={t("discharge.summary.hospitalCoursePlaceholder")}
            />
          </div>
        )}

        <DocField label={t("discharge.summary.dischargeMeds")}>
          {summary && summary.dischargeMeds.length > 0 ? (
            <ul className="list-disc pl-5 flex flex-col gap-0.5">
              {summary.dischargeMeds.map((med, i) => (
                <li key={i}>{med}</li>
              ))}
            </ul>
          ) : (
            "—"
          )}
        </DocField>

        <DocField label={t("discharge.summary.followUpPlan")}>
          {summary?.followUpPlan ?? "—"}
        </DocField>
      </div>
    </Drawer>
  );
}

function DocField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[length:var(--font-size-xs)] uppercase tracking-wide font-[var(--fw-semibold)] text-[var(--color-text-muted)]">
        {label}
      </span>
      <div className="text-[length:var(--font-size-sm)] text-[var(--color-text)] leading-[var(--lh-normal)]">
        {children}
      </div>
    </div>
  );
}
