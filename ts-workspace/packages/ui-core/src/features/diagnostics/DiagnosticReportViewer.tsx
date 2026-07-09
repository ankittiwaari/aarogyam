import { FileX, FlaskConical, Printer, Scan } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { Skeleton } from "../../components/ui/Skeleton";
import { formatIsoDateTime } from "../../lib/format";
import { LabResultTable } from "./LabResultTable";
import { useReport } from "./useReport";
import type { DiagnosticReport } from "./types";

// PART C — Embeddable report viewer.
// Strictly isolated: NO sidebar, nav, or page chrome. It accepts a reportId,
// resolves the report, and renders a clean, printable medical document that can
// be dropped into the Doctor's Rounding interface or the Patient Portal. It owns
// its own density so it looks identical wherever it is embedded.
export function DiagnosticReportViewer({ reportId }: { reportId: string }) {
  const { t } = useTranslation();
  const state = useReport(reportId);

  return (
    <DensityProvider density="comfortable">
      <article className="bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-sm)] p-6 md:p-8 max-w-[820px] mx-auto">
        {state.status === "loading" && <ViewerSkeleton />}
        {state.status === "notFound" && (
          <EmptyState
            icon={<FileX className="w-8 h-8" />}
            title={t("diagnostics.viewer.notFoundTitle")}
            description={t("diagnostics.viewer.notFoundBody", { id: reportId })}
          />
        )}
        {state.status === "ready" && <ReportDocument report={state.report} />}
      </article>
    </DensityProvider>
  );
}

function ReportDocument({ report }: { report: DiagnosticReport }) {
  const { t } = useTranslation();
  const isLab = report.content.kind === "LAB";

  return (
    <div className="flex flex-col gap-5">
      {/* Hospital letterhead */}
      <header className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[var(--color-border-strong)]">
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden
            className="flex items-center justify-center w-11 h-11 rounded-[var(--radius-md)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] shrink-0"
          >
            {isLab ? <FlaskConical className="w-6 h-6" /> : <Scan className="w-6 h-6" />}
          </span>
          <div className="min-w-0">
            <p className="text-lg font-[var(--fw-semibold)] text-[var(--color-text)] leading-[var(--lh-tight)]">
              {t("app.fullName")}
            </p>
            <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
              {t("app.branch")}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          leadingIcon={<Printer className="w-[var(--icon)] h-[var(--icon)]" />}
          onClick={() => window.print()}
          className="print:hidden"
        >
          {t("diagnostics.viewer.print")}
        </Button>
      </header>

      {/* Report title */}
      <div>
        <h2 className="text-xl font-[var(--fw-semibold)] text-[var(--color-text)]">
          {isLab ? t("diagnostics.viewer.labTitle") : t("diagnostics.viewer.radiologyTitle")}
        </h2>
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-muted)] tabular-nums">
          {t("diagnostics.viewer.reportId", { id: report.id })}
        </p>
      </div>

      {/* Patient identity — ≥2 identifiers, never truncated */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 p-4 rounded-[var(--radius-md)] bg-[var(--color-surface-2)]">
        <Field label={t("diagnostics.viewer.patient")} value={report.patientName} />
        <Field label={t("patientBanner.uhid")} value={report.mrn} mono />
        <Field label={t("diagnostics.viewer.signedBy")} value={report.signedBy} />
        <Field
          label={t("diagnostics.viewer.reportedOn")}
          value={formatIsoDateTime(report.date)}
          mono
        />
      </dl>

      {/* Body */}
      {report.content.kind === "LAB" ? (
        <section aria-label={t("diagnostics.viewer.labTitle")}>
          <LabResultTable rows={report.content.rows} />
          <p className="mt-3 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
            {t("diagnostics.viewer.referenceNote")}
          </p>
        </section>
      ) : (
        <section aria-label={t("diagnostics.viewer.radiologyTitle")} className="flex flex-col gap-2">
          <p className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text-secondary)]">
            {t(`diagnostics.modality.${report.content.modality}`)}
            {report.content.templateId &&
              ` · ${t(`diagnostics.templates.${report.content.templateId}.label`)}`}
          </p>
          <p className="whitespace-pre-wrap leading-[var(--lh-normal)] text-[length:var(--font-size-body)] text-[var(--color-text)]">
            {report.content.text}
          </p>
        </section>
      )}

      {/* Signature footer */}
      <footer className="pt-4 border-t border-[var(--color-border)] flex flex-col gap-1">
        <p className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {report.signedBy}
        </p>
        <p className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
          {t("diagnostics.viewer.electronicallySigned", {
            datetime: formatIsoDateTime(report.date),
          })}
        </p>
      </footer>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <dt className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">{label}</dt>
      <dd className={`text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)] ${mono ? "tabular-nums" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

function ViewerSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <Skeleton className="h-11 w-2/3" />
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
