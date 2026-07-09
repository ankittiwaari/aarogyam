import { zodResolver } from "@hookform/resolvers/zod";
import { PenLine, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Drawer } from "../../components/ui/Drawer";
import { FormField } from "../../components/ui/FormField";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { formatIsoTime } from "../../lib/format";
import { templatesForModality, type TemplateId } from "./panels";
import { makeRadiologyReportSchema, type RadiologyReportInput } from "./radiologyReportSchema";
import type { RadiologyTask } from "./types";

export type FinalizeInput = { templateId: TemplateId | null; text: string };

type RadiologyReportingDrawerProps = {
  task: RadiologyTask | null;
  onClose: () => void;
  onFinalize: (taskId: string, input: FinalizeInput) => void;
};

// PART B.2 — Reporting view in a drawer (keeps the worklist visible). Pick a
// standard template to populate the report body, then finalise & sign with a
// patient-verified confirmation step.
export function RadiologyReportingDrawer({ task, onClose, onFinalize }: RadiologyReportingDrawerProps) {
  const { t } = useTranslation();
  return (
    <Drawer
      open={task !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t("diagnostics.radiology.reportingTitle")}
      description={task ? `${t(`diagnostics.modality.${task.modality}`)} · ${formatIsoTime(task.scheduledTime)}` : undefined}
      size="xl"
    >
      {task && <ReportingForm key={task.id} task={task} onFinalize={onFinalize} onClose={onClose} />}
    </Drawer>
  );
}

function ReportingForm({
  task,
  onFinalize,
  onClose,
}: {
  task: RadiologyTask;
  onFinalize: (taskId: string, input: FinalizeInput) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const schema = makeRadiologyReportSchema(t);
  const templates = templatesForModality(task.modality);
  const [templateId, setTemplateId] = useState<TemplateId | "">("");
  const [confirming, setConfirming] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RadiologyReportInput>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { text: "" },
  });

  function applyTemplate(id: TemplateId | "") {
    setTemplateId(id);
    if (id) {
      setValue("text", t(`diagnostics.templates.${id}.body`), { shouldValidate: true });
    }
  }

  // Valid report body → move to the verification step (inline, no stacked modal).
  function onValid() {
    setConfirming(true);
  }

  function confirmFinalize(values: RadiologyReportInput) {
    onFinalize(task.id, { templateId: templateId || null, text: values.text });
    onClose();
  }

  return (
    <form noValidate onSubmit={handleSubmit(onValid)} className="flex flex-col gap-[var(--space-section)]">
      <div className="rounded-[var(--radius-md)] bg-[var(--color-surface-2)] px-3 py-2">
        <p className="font-[var(--fw-semibold)] text-[var(--color-text)]">{task.patientName}</p>
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
          {t("patientBanner.uhid")} {task.mrn} · {t(`diagnostics.modality.${task.modality}`)}
        </p>
      </div>

      <FormField label={t("diagnostics.radiology.templateLabel")} hint={t("diagnostics.radiology.templateHint")}>
        {({ id }) => (
          <Select
            id={id}
            value={templateId}
            onChange={(e) => applyTemplate(e.target.value as TemplateId | "")}
            disabled={confirming}
          >
            <option value="">{t("diagnostics.radiology.templatePlaceholder")}</option>
            {templates.map((tid) => (
              <option key={tid} value={tid}>
                {t(`diagnostics.templates.${tid}.label`)}
              </option>
            ))}
          </Select>
        )}
      </FormField>

      <FormField label={t("diagnostics.radiology.findingsLabel")} required error={errors.text?.message}>
        {({ id, invalid, describedBy }) => (
          <Textarea
            id={id}
            rows={14}
            placeholder={t("diagnostics.radiology.findingsPlaceholder")}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            readOnly={confirming}
            {...register("text")}
          />
        )}
      </FormField>

      {confirming ? (
        <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4">
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text)]">
            {t("diagnostics.radiology.confirmConsequence")}
          </p>
          <p className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)] tabular-nums">
            {task.patientName} · {t("patientBanner.uhid")} {task.mrn}
          </p>
          <div className="flex items-center justify-end gap-2 flex-wrap">
            <Button variant="secondary" type="button" onClick={() => setConfirming(false)}>
              {t("diagnostics.radiology.backToEdit")}
            </Button>
            <Button
              variant="primary"
              type="button"
              leadingIcon={<ShieldCheck className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={handleSubmit(confirmFinalize)}
            >
              {t("diagnostics.radiology.confirmSign")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-end gap-2 flex-wrap">
          <Button variant="secondary" type="button" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="primary"
            type="submit"
            leadingIcon={<PenLine className="w-[var(--icon)] h-[var(--icon)]" />}
          >
            {t("diagnostics.radiology.finalize")}
          </Button>
        </div>
      )}
    </form>
  );
}
