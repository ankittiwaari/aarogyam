import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { cn } from "../../lib/cn";
import { ANALYTES, analytesForPanel, referenceRangeLabel } from "./panels";
import type { AnalyteId } from "./panels";
import { makeResultEntrySchema, type ResultEntryValues } from "./resultEntrySchema";
import type { LabSample } from "./types";

type ResultEntryFormProps = {
  sample: LabSample;
  onSubmitResults: (values: Partial<Record<AnalyteId, number>>) => void;
};

// Spreadsheet-style result entry for one sample. Mount with key={sample.id} so
// switching samples resets the form. One numeric input per panel analyte, with
// its reference range inline; "Submit for Verification" routes the sample to the
// pathologist. (form skill: zod single source of truth, validate on
// blur→change-after-error, disable submit during request.)
export function ResultEntryForm({ sample, onSubmitResults }: ResultEntryFormProps) {
  const { t } = useTranslation();
  const analytes = analytesForPanel(sample.panelId);
  const schema = makeResultEntrySchema(t);

  const defaultValues: ResultEntryValues = Object.fromEntries(
    analytes.map((a) => [a, sample.results[a] !== undefined ? String(sample.results[a]) : ""]),
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResultEntryValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues,
  });

  const errorCount = Object.keys(errors).length;

  function onSubmit(values: ResultEntryValues) {
    const parsed: Partial<Record<AnalyteId, number>> = {};
    for (const a of analytes) parsed[a] = Number(values[a]);
    onSubmitResults(parsed);
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-[var(--space-section)]">
      <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
        <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
          <thead>
            <tr className="bg-[var(--color-surface-2)]">
              <th scope="col" className="text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2">
                {t("diagnostics.lab.preview.test")}
              </th>
              <th scope="col" className="text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 whitespace-nowrap">
                {t("diagnostics.lab.preview.reference")}
              </th>
              <th scope="col" className="text-left font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 w-[200px]">
                {t("diagnostics.lab.preview.result")}
              </th>
            </tr>
          </thead>
          <tbody>
            {analytes.map((analyteId) => {
              const fieldId = `result-${sample.id}-${analyteId}`;
              const errorId = `${fieldId}-error`;
              const error = errors[analyteId]?.message;
              const { unit } = ANALYTES[analyteId];
              return (
                <tr key={analyteId} className="border-t border-[var(--color-border)] align-top">
                  <th scope="row" className="text-left px-3 py-2 font-[var(--fw-medium)] text-[var(--color-text)]">
                    <label htmlFor={fieldId}>{t(`diagnostics.analytes.${analyteId}`)}</label>
                  </th>
                  <td className="px-3 py-2 text-right tabular-nums text-[var(--color-text-secondary)] whitespace-nowrap">
                    {referenceRangeLabel(analyteId)} {unit}
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      id={fieldId}
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min={0}
                      placeholder="0"
                      trailingSlot={
                        <span className="pr-3 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                          {unit}
                        </span>
                      }
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                      {...register(analyteId)}
                    />
                    <p
                      id={errorId}
                      role={error ? "alert" : undefined}
                      className={cn(
                        "mt-1 text-[length:var(--font-size-xs)] text-[var(--color-danger)]",
                        !error && "sr-only",
                      )}
                    >
                      {error ?? ""}
                    </p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <footer className="flex items-center justify-between gap-3 flex-wrap">
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]" aria-hidden>
          <span className="text-[var(--color-danger)]">*</span> {t("common.required")}
        </span>
        <div className="flex items-center gap-3">
          {errorCount > 0 && (
            <span role="status" className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]">
              {t("diagnostics.lab.entry.errors.summary", { count: errorCount })}
            </span>
          )}
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            leadingIcon={<CheckCircle2 className="w-[var(--icon)] h-[var(--icon)]" />}
          >
            {t("diagnostics.lab.entry.submit")}
          </Button>
        </div>
      </footer>
    </form>
  );
}
