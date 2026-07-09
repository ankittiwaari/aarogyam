import { zodResolver } from "@hookform/resolvers/zod";
import { Activity, Check, Clock } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormSection } from "../../components/patterns/FormSection";
import { PatientBanner } from "../../components/patterns/PatientBanner";
import { Button } from "../../components/ui/Button";
import { FormField } from "../../components/ui/FormField";
import { Input } from "../../components/ui/Input";
import { RadioGroup, type RadioOption } from "../../components/ui/RadioGroup";
import { Textarea } from "../../components/ui/Textarea";
import { formatTimeShort } from "../../lib/format";
import {
  computeNews2,
  type Consciousness,
  type VitalsReading,
} from "../../lib/vitals";
import { News2Panel } from "./News2Panel";
import {
  CONSCIOUSNESS_VALUES,
  makeObservationSchema,
  type ObservationInput,
} from "./observationSchema";
import { RecentReadingsTable } from "./RecentReadingsTable";
import { RECORDING_NURSE, type WardPatient } from "./ward";

const NUMERIC_FIELDS = [
  { name: "respRate", unit: "breaths/min", step: "1", placeholder: "18" },
  { name: "spo2", unit: "%", step: "1", placeholder: "97" },
  { name: "systolic", unit: "mmHg", step: "1", placeholder: "120" },
  { name: "diastolic", unit: "mmHg", step: "1", placeholder: "80" },
  { name: "heartRate", unit: "bpm", step: "1", placeholder: "84" },
  { name: "temp", unit: "°C", step: "0.1", placeholder: "37.0" },
] as const;

function num(v: string | undefined): number | undefined {
  const s = (v ?? "").trim();
  if (s === "") return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

function defaultValues(): ObservationInput {
  return {
    timeHHmm: formatTimeShort(new Date()),
    temp: "",
    heartRate: "",
    respRate: "",
    systolic: "",
    diastolic: "",
    spo2: "",
    onOxygen: false,
    consciousness: "A",
    painScore: "",
    notes: "",
  };
}

type PatientObservationsProps = {
  patient: WardPatient;
  readings: VitalsReading[];
  onSave: (reading: VitalsReading) => void;
};

// One patient's capture + history. Mount with `key={patient.id}` so switching
// patients resets the form cleanly.
export function PatientObservations({
  patient,
  readings,
  onSave,
}: PatientObservationsProps) {
  const { t } = useTranslation();
  const schema = makeObservationSchema(t);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ObservationInput>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: defaultValues(),
  });

  const values = useWatch({ control });
  const live: Partial<VitalsReading> = {
    temp: num(values.temp),
    heartRate: num(values.heartRate),
    respRate: num(values.respRate),
    systolic: num(values.systolic),
    diastolic: num(values.diastolic),
    spo2: num(values.spo2),
    onOxygen: values.onOxygen,
    consciousness: values.consciousness as Consciousness,
    painScore: num(values.painScore),
  };
  const news = computeNews2(live);
  const errorCount = Object.keys(errors).length;

  const avpuOptions: RadioOption<Consciousness>[] = CONSCIOUSNESS_VALUES.map((c) => ({
    value: c,
    label: t(`vitals.avpu.${c}`),
  }));

  function onSubmit(v: ObservationInput) {
    const now = new Date();
    const [h, m] = v.timeHHmm.split(":").map(Number);
    const recordedAt = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      h,
      m,
    ).toISOString();

    onSave({
      id: crypto.randomUUID(),
      recordedAt,
      recordedBy: RECORDING_NURSE,
      temp: num(v.temp),
      heartRate: num(v.heartRate),
      respRate: num(v.respRate),
      systolic: num(v.systolic),
      diastolic: num(v.diastolic),
      spo2: num(v.spo2),
      onOxygen: v.onOxygen,
      consciousness: v.consciousness as Consciousness,
      painScore: num(v.painScore),
      notes: v.notes.trim() || undefined,
    });
    setSavedAt(new Date().toISOString());
    reset(defaultValues());
  }

  return (
    <div className="flex flex-col gap-[var(--space-section)] min-w-0">
      <PatientBanner
        name={patient.name}
        honorific={patient.honorific}
        ageDisplay={patient.ageDisplay}
        sex={patient.sex}
        uhid={patient.uhid}
        abha={patient.abha}
        ward={patient.ward}
        bed={patient.bed}
        encounterLabel={patient.encounterLabel}
        allergies={patient.allergies}
        alerts={patient.alerts}
      />

      <News2Panel result={news} />

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-[var(--space-section)]"
      >
        <FormSection
          title={t("observations.vitalsSection")}
          description={t("observations.vitalsSectionHint")}
        >
          <FormField
            label={t("observations.recordedAt")}
            required
            error={errors.timeHHmm?.message}
            className="sm:col-span-12"
          >
            {({ id, invalid, describedBy }) => (
              <div className="flex items-center gap-2">
                <Input
                  id={id}
                  inputMode="numeric"
                  placeholder="HH:mm"
                  className="max-w-[140px]"
                  leadingIcon={<Clock className="w-[var(--icon)] h-[var(--icon)]" />}
                  aria-invalid={invalid || undefined}
                  aria-describedby={describedBy}
                  {...register("timeHHmm")}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setValue("timeHHmm", formatTimeShort(new Date()), {
                      shouldValidate: true,
                    })
                  }
                >
                  {t("observations.now")}
                </Button>
              </div>
            )}
          </FormField>

          <div className="sm:col-span-12 grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-[var(--space-field)]">
            {NUMERIC_FIELDS.map((field) => (
              <FormField
                key={field.name}
                label={t(`vitals.fields.${field.name}`)}
                error={errors[field.name]?.message}
              >
                {({ id, invalid, describedBy }) => (
                  <Input
                    id={id}
                    type="number"
                    inputMode="decimal"
                    step={field.step}
                    placeholder={field.placeholder}
                    trailingSlot={
                      <span className="pr-3 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                        {field.unit}
                      </span>
                    }
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    {...register(field.name)}
                  />
                )}
              </FormField>
            ))}
          </div>

          <label className="sm:col-span-12 flex items-center gap-2 min-h-[var(--tap-min)] cursor-pointer select-none text-[length:var(--font-size-sm)] text-[var(--color-text)]">
            <input
              type="checkbox"
              className="shrink-0 w-4 h-4 rounded-[var(--radius-sm)] accent-[var(--color-primary)] border border-[var(--color-border-strong)] cursor-pointer focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
              {...register("onOxygen")}
            />
            <span>{t("observations.onOxygenLabel")}</span>
          </label>
        </FormSection>

        <FormSection
          title={t("observations.obsSection")}
          description={t("observations.obsSectionHint")}
        >
          <FormField
            label={t("vitals.fields.consciousness")}
            required
            className="sm:col-span-12"
          >
            {() => (
              <Controller
                control={control}
                name="consciousness"
                render={({ field }) => (
                  <RadioGroup<Consciousness>
                    name={field.name}
                    value={field.value as Consciousness}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={avpuOptions}
                  />
                )}
              />
            )}
          </FormField>

          <FormField
            label={t("vitals.fields.painScore")}
            hint={t("observations.painHint")}
            error={errors.painScore?.message}
            className="sm:col-span-4"
          >
            {({ id, invalid, describedBy }) => (
              <Input
                id={id}
                type="number"
                inputMode="numeric"
                min={0}
                max={10}
                placeholder="0"
                trailingSlot={
                  <span className="pr-3 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                    / 10
                  </span>
                }
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                {...register("painScore")}
              />
            )}
          </FormField>

          <FormField label={t("observations.notesLabel")} className="sm:col-span-12">
            {({ id }) => (
              <Textarea
                id={id}
                rows={3}
                placeholder={t("observations.notesPlaceholder")}
                {...register("notes")}
              />
            )}
          </FormField>
        </FormSection>

        <footer className="sticky bottom-0 z-[var(--z-sticky)] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-md)] px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]" aria-hidden>
              <span className="text-[var(--color-danger)]">*</span> {t("common.required")}
            </span>
            {errorCount > 0 && (
              <span role="status" className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]">
                {t("observations.errors.summary", { count: errorCount })}
              </span>
            )}
            {savedAt && errorCount === 0 && (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1 text-[length:var(--font-size-xs)] text-[var(--color-stable)] tabular-nums"
              >
                <Check className="w-3.5 h-3.5" aria-hidden />
                {t("observations.savedAt", { time: formatTimeShort(new Date(savedAt)) })}
              </span>
            )}
          </div>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            leadingIcon={<Activity className="w-[var(--icon)] h-[var(--icon)]" />}
          >
            {t("observations.save")}
          </Button>
        </footer>
      </form>

      <section className="flex flex-col gap-2">
        <h2 className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {t("observations.flowsheet.title")}
        </h2>
        <RecentReadingsTable readings={readings} />
      </section>
    </div>
  );
}
