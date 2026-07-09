import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Drawer } from "../../components/ui/Drawer";
import { StatusPill } from "../../components/ui/StatusPill";
import { formatIndianDate, formatTimeShort } from "../../lib/format";
import { DISPOSITION_META, lengthOfStayDays } from "./dischargeDisposition";
import type { DischargeRecord } from "./types";

type DischargeRecordDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: DischargeRecord | null;
};

// Read-only detail view of one completed discharge (detail-view skill): identity
// header (≥2 identifiers), encounter key facts, then the signed discharge-summary
// document. No edit/sign path — a closed encounter is a record, not a draft.
export function DischargeRecordDrawer({
  open,
  onOpenChange,
  record,
}: DischargeRecordDrawerProps) {
  const { t } = useTranslation();

  if (!record) return null;

  const meta = DISPOSITION_META[record.disposition];
  const los = lengthOfStayDays(record.admittedAt, record.dischargedAt);
  const dateTime = (d: Date) =>
    `${formatIndianDate(d)} ${formatTimeShort(d)}`;
  const { summary } = record;

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title={record.name}
      description={`${record.mrn} · ${record.age}Y / ${record.sex} · ${record.ward} · ${record.bed}`}
      footer={
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          {t("common.close")}
        </Button>
      }
    >
      <div className="flex flex-col gap-4 max-w-[680px] mx-auto">
        {/* Encounter key facts */}
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] shadow-[var(--shadow-sm)] p-5">
          <div className="grid grid-cols-2 gap-x-4 gap-y-4">
            <Field label={t("discharge.history.record.admitted")}>
              {dateTime(record.admittedAt)}
            </Field>
            <Field label={t("discharge.history.record.discharged")}>
              {dateTime(record.dischargedAt)}
            </Field>
            <Field label={t("discharge.history.record.lengthOfStay")}>
              {t("discharge.history.losFull", { count: los })}
            </Field>
            <Field label={t("discharge.history.record.consultant")}>
              {record.consultant}
            </Field>
            <Field label={t("discharge.history.record.disposition")}>
              <StatusPill kind={meta.kind} label={t(meta.labelKey)} />
            </Field>
          </div>
        </section>

        {/* Signed discharge-summary document */}
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] shadow-[var(--shadow-sm)] p-6 flex flex-col gap-5">
          <div className="text-center border-b border-[var(--color-border)] pb-3">
            <h3 className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
              {t("app.branch")}
            </h3>
            <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
              {t("discharge.summary.documentTitle")}
            </p>
          </div>

          <Field label={t("discharge.summary.primaryDiagnosis")}>
            {summary.primaryDiagnosis}
          </Field>

          <Field label={t("discharge.summary.hospitalCourse")}>
            {summary.hospitalCourse}
          </Field>

          <Field label={t("discharge.summary.dischargeMeds")}>
            {summary.dischargeMeds.length > 0 ? (
              <ul className="list-disc pl-5 flex flex-col gap-0.5">
                {summary.dischargeMeds.map((med, i) => (
                  <li key={i}>{med}</li>
                ))}
              </ul>
            ) : (
              "—"
            )}
          </Field>

          <Field label={t("discharge.summary.followUpPlan")}>
            {summary.followUpPlan}
          </Field>
        </section>
      </div>
    </Drawer>
  );
}

// Label/value field, matching SummaryDrawer's document styling so the two
// discharge-summary views read identically.
function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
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
