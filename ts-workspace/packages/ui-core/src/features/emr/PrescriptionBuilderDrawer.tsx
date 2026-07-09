import { Pill, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Combobox, type ComboboxItem } from "../../components/ui/Combobox";
import { Drawer } from "../../components/ui/Drawer";
import { FormField } from "../../components/ui/FormField";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { cn } from "../../lib/cn";
import {
  findDrug,
  RX_DURATIONS,
  RX_FREQUENCIES,
  RX_ROUTES,
  searchDrugs,
  type CatalogDrug,
  type RxFrequency,
  type RxRoute,
} from "./catalog";
import { PatientIdentityStrip } from "./PatientIdentityStrip";
import type { Allergy, ChartPatient, Prescription } from "./types";

const PENICILLIN_CLASS = ["amoxicillin", "amoxiclav", "augmentin", "ampicillin", "ceftriaxone", "cef"];

// Cross-check the selected drug against recorded allergies (substance match plus
// a small beta-lactam class rule). Returns the matched allergen to warn on (§6).
function allergyConflict(
  drug: CatalogDrug,
  allergies: Allergy[] | "unknown",
): string | null {
  if (allergies === "unknown") return null;
  const hay = `${drug.generic} ${drug.brand ?? ""} ${drug.id}`.toLowerCase();
  for (const a of allergies) {
    const sub = a.substance.toLowerCase();
    if (hay.includes(sub)) return a.substance;
    if (sub.includes("penicillin") && PENICILLIN_CLASS.some((k) => hay.includes(k))) {
      return a.substance;
    }
  }
  return null;
}

type PrescriptionBuilderDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: ChartPatient;
  clinician: string;
  onAdd: (rx: Prescription) => void;
  makeId: () => string;
};

export function PrescriptionBuilderDrawer({
  open,
  onOpenChange,
  patient,
  clinician,
  onAdd,
  makeId,
}: PrescriptionBuilderDrawerProps) {
  const { t } = useTranslation();

  const [formKey, setFormKey] = useState(0);
  const [comboValue, setComboValue] = useState<ComboboxItem | null>(null);
  const [drug, setDrug] = useState<CatalogDrug | null>(null);
  const [strength, setStrength] = useState("");
  const [route, setRoute] = useState<RxRoute>("PO");
  const [dose, setDose] = useState("");
  const [frequency, setFrequency] = useState<RxFrequency | "">("");
  const [duration, setDuration] = useState("");
  const [quantity, setQuantity] = useState("");
  const [instructions, setInstructions] = useState("");
  const [errors, setErrors] = useState<{
    drug?: boolean;
    dose?: boolean;
    frequency?: boolean;
    duration?: boolean;
  }>({});

  function pickDrug(item: ComboboxItem) {
    const d = findDrug(item.id);
    setComboValue(item);
    setDrug(d ?? null);
    setErrors((e) => ({ ...e, drug: false }));
    if (d) {
      setStrength(d.strengths[0] ?? "");
      setRoute(d.defaultRoute);
    }
  }

  function applyTemplate(tplDose: string, tplFreq: RxFrequency, tplDuration: string) {
    setDose(tplDose);
    setFrequency(tplFreq);
    setDuration(tplDuration);
    setErrors({});
  }

  function reset() {
    setFormKey((k) => k + 1);
    setComboValue(null);
    setDrug(null);
    setStrength("");
    setRoute("PO");
    setDose("");
    setFrequency("");
    setDuration("");
    setQuantity("");
    setInstructions("");
    setErrors({});
  }

  function submit(addAnother: boolean) {
    const next = {
      drug: !drug,
      dose: dose.trim() === "",
      frequency: frequency === "",
      duration: duration === "",
    };
    setErrors(next);
    if (next.drug || next.dose || next.frequency || next.duration || !drug) return;

    onAdd({
      id: makeId(),
      drugName: drug.brand ? `${drug.generic} (${drug.brand})` : drug.generic,
      strength: strength || undefined,
      form: drug.form,
      route,
      dose: dose.trim(),
      frequency: frequency as RxFrequency,
      duration,
      quantity: quantity.trim() || undefined,
      instructions: instructions.trim() || undefined,
      status: "active",
      prescribedBy: clinician,
      prescribedAt: new Date().toISOString(),
    });

    if (addAnother) reset();
    else onOpenChange(false);
  }

  const conflict = drug ? allergyConflict(drug, patient.allergies) : null;

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("emr.rx.builderTitle")}
      description={t("emr.rx.builderSubtitle")}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button variant="secondary" onClick={() => submit(true)}>
            {t("emr.rx.addAnother")}
          </Button>
          <Button variant="primary" onClick={() => submit(false)}>
            {t("emr.rx.add")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-[var(--space-field)]">
        <PatientIdentityStrip patient={patient} />

        <FormField
          label={t("emr.rx.drug")}
          required
          error={errors.drug ? t("emr.rx.drugRequired") : undefined}
          hint={t("emr.rx.drugHint")}
        >
          {({ id, invalid, describedBy }) => (
            <Combobox
              key={formKey}
              id={id}
              invalid={invalid}
              describedBy={describedBy}
              value={comboValue}
              onChange={pickDrug}
              onClear={reset}
              search={searchDrugs}
              minChars={1}
              placeholder={t("emr.rx.drugPlaceholder")}
              emptyLabel={t("emr.noMatches")}
              loadingLabel={t("emr.searching")}
            />
          )}
        </FormField>

        {/* Allergy alert — colour + icon + text (§6, §10). */}
        {conflict && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-subtle)] px-3 py-2"
          >
            <TriangleAlert className="w-[var(--icon)] h-[var(--icon)] shrink-0 text-[var(--color-danger)]" aria-hidden />
            <span className="text-[length:var(--font-size-sm)] text-[var(--color-danger)]">
              {t("emr.rx.allergyAlert", { allergen: conflict })}
            </span>
          </div>
        )}

        {drug && (
          <>
            {/* Dose templates for the selected drug */}
            {drug.doseTemplates.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]">
                  {t("emr.rx.doseTemplates")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {drug.doseTemplates.map((tpl) => {
                    const selected =
                      dose === tpl.dose &&
                      frequency === tpl.frequency &&
                      duration === tpl.duration;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyTemplate(tpl.dose, tpl.frequency, tpl.duration)}
                        className={cn(
                          "px-2.5 py-1 rounded-[var(--radius-full)] border text-[length:var(--font-size-xs)] tabular-nums",
                          "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                          selected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-[var(--fw-medium)]"
                            : "border-[var(--color-border-strong)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)]",
                        )}
                      >
                        {tpl.dose} · {t(`emr.rx.frequency.${tpl.frequency}`)} · {tpl.duration}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={t("emr.rx.strength")}>
                {({ id }) => (
                  <Select id={id} value={strength} onChange={(e) => setStrength(e.target.value)}>
                    {drug.strengths.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                )}
              </FormField>

              <FormField label={t("emr.rx.routeLabel")} required>
                {({ id }) => (
                  <Select id={id} value={route} onChange={(e) => setRoute(e.target.value as RxRoute)}>
                    {RX_ROUTES.map((r) => (
                      <option key={r} value={r}>
                        {r} · {t(`emr.rx.route.${r}`)}
                      </option>
                    ))}
                  </Select>
                )}
              </FormField>

              <FormField
                label={t("emr.rx.dose")}
                required
                error={errors.dose ? t("emr.rx.doseRequired") : undefined}
              >
                {({ id, invalid, describedBy }) => (
                  <Input
                    id={id}
                    value={dose}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    placeholder={t("emr.rx.dosePlaceholder")}
                    onChange={(e) => {
                      setDose(e.target.value);
                      if (errors.dose) setErrors((x) => ({ ...x, dose: false }));
                    }}
                  />
                )}
              </FormField>

              <FormField
                label={t("emr.rx.frequencyLabel")}
                required
                error={errors.frequency ? t("emr.rx.frequencyRequired") : undefined}
              >
                {({ id, invalid, describedBy }) => (
                  <Select
                    id={id}
                    value={frequency}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    onChange={(e) => {
                      setFrequency(e.target.value as RxFrequency | "");
                      if (errors.frequency) setErrors((x) => ({ ...x, frequency: false }));
                    }}
                  >
                    <option value="">{t("emr.rx.selectFrequency")}</option>
                    {RX_FREQUENCIES.map((f) => (
                      <option key={f} value={f}>
                        {f} · {t(`emr.rx.frequency.${f}`)}
                      </option>
                    ))}
                  </Select>
                )}
              </FormField>

              <FormField
                label={t("emr.rx.duration")}
                required
                error={errors.duration ? t("emr.rx.durationRequired") : undefined}
              >
                {({ id, invalid, describedBy }) => (
                  <Select
                    id={id}
                    value={duration}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    onChange={(e) => {
                      setDuration(e.target.value);
                      if (errors.duration) setErrors((x) => ({ ...x, duration: false }));
                    }}
                  >
                    <option value="">{t("emr.rx.selectDuration")}</option>
                    {RX_DURATIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                )}
              </FormField>

              <FormField label={t("emr.rx.quantity")} hint={t("emr.rx.quantityHint")}>
                {({ id }) => (
                  <Input
                    id={id}
                    value={quantity}
                    inputMode="numeric"
                    placeholder={t("emr.rx.quantityPlaceholder")}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                )}
              </FormField>
            </div>

            <FormField label={t("emr.rx.instructions")}>
              {({ id }) => (
                <Textarea
                  id={id}
                  value={instructions}
                  rows={2}
                  placeholder={t("emr.rx.instructionsPlaceholder")}
                  onChange={(e) => setInstructions(e.target.value)}
                />
              )}
            </FormField>

            {/* Live preview of the sig line */}
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2">
              <span className="flex items-center gap-2 text-[length:var(--font-size-sm)] text-[var(--color-text)]">
                <Pill className="w-4 h-4 text-[var(--color-text-muted)]" aria-hidden />
                <span className="font-[var(--fw-medium)]">
                  {drug.generic} {strength}
                </span>
              </span>
              <span className="block mt-0.5 text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
                {[
                  dose,
                  route && t(`emr.rx.route.${route}`),
                  frequency && t(`emr.rx.frequency.${frequency}`),
                  duration,
                ]
                  .filter(Boolean)
                  .join(" · ") || t("emr.rx.previewEmpty")}
              </span>
            </div>
          </>
        )}
      </div>
    </Drawer>
  );
}
