import { Calendar } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Combobox, type ComboboxItem } from "../../components/ui/Combobox";
import { Drawer } from "../../components/ui/Drawer";
import { FormField } from "../../components/ui/FormField";
import { Input } from "../../components/ui/Input";
import { RadioGroup, type RadioOption } from "../../components/ui/RadioGroup";
import { Textarea } from "../../components/ui/Textarea";
import { parseIndianDate } from "../../lib/format";
import { searchProblems } from "./catalog";
import type { Problem, ProblemStatus } from "./types";

const STATUSES: ProblemStatus[] = ["active", "chronic", "resolved"];

type ProblemDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: Problem | null; // null → add mode
  clinician: string;
  onSave: (problem: Problem) => void;
  makeId: () => string;
};

// Add / edit a single problem. Catalog-search-driven (ICD-10) with a few fields;
// validated inline (selection required, onset date must be dd/MM/yyyy if given).
export function ProblemDrawer({
  open,
  onOpenChange,
  initial,
  clinician,
  onSave,
  makeId,
}: ProblemDrawerProps) {
  const { t } = useTranslation();

  const [selected, setSelected] = useState<ComboboxItem | null>(
    initial ? { id: initial.code, label: initial.name, sublabel: initial.code } : null,
  );
  const [status, setStatus] = useState<ProblemStatus>(initial?.status ?? "active");
  const [isPrimary, setIsPrimary] = useState(initial?.isPrimary ?? false);
  const [onsetDate, setOnsetDate] = useState(initial?.onsetDate ?? "");
  const [note, setNote] = useState(initial?.note ?? "");

  const [selectionError, setSelectionError] = useState(false);
  const [dateError, setDateError] = useState(false);

  const statusOptions: RadioOption<ProblemStatus>[] = STATUSES.map((s) => ({
    value: s,
    label: t(`emr.problems.status.${s}`),
  }));

  function submit() {
    let ok = true;
    if (!selected) {
      setSelectionError(true);
      ok = false;
    }
    if (onsetDate.trim() && !parseIndianDate(onsetDate.trim())) {
      setDateError(true);
      ok = false;
    }
    if (!ok || !selected) return;

    onSave({
      id: initial?.id ?? makeId(),
      code: selected.id,
      name: selected.label,
      status,
      isPrimary,
      onsetDate: onsetDate.trim() || undefined,
      note: note.trim() || undefined,
      recordedBy: initial?.recordedBy ?? clinician,
      recordedAt: initial?.recordedAt ?? new Date().toISOString(),
    });
    onOpenChange(false);
  }

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title={initial ? t("emr.problems.editTitle") : t("emr.problems.addTitle")}
      description={t("emr.problems.drawerSubtitle")}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button variant="primary" onClick={submit}>
            {initial ? t("emr.problems.saveEdit") : t("emr.problems.addAction")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-[var(--space-field)]">
        <FormField
          label={t("emr.problems.diagnosis")}
          required
          error={selectionError ? t("emr.problems.diagnosisRequired") : undefined}
          hint={t("emr.problems.diagnosisHint")}
        >
          {({ id, invalid, describedBy }) => (
            <Combobox
              id={id}
              invalid={invalid}
              describedBy={describedBy}
              value={selected}
              onChange={(item) => {
                setSelected(item);
                setSelectionError(false);
              }}
              onClear={() => setSelected(null)}
              search={searchProblems}
              placeholder={t("emr.problems.searchPlaceholder")}
              emptyLabel={t("emr.noMatches")}
              loadingLabel={t("emr.searching")}
            />
          )}
        </FormField>

        <FormField label={t("emr.problems.statusLabel")} required>
          {() => (
            <RadioGroup<ProblemStatus>
              name="problem-status"
              value={status}
              onChange={setStatus}
              options={statusOptions}
            />
          )}
        </FormField>

        <label className="flex items-center gap-2 min-h-[var(--tap-min)] cursor-pointer select-none text-[length:var(--font-size-sm)] text-[var(--color-text)]">
          <input
            type="checkbox"
            checked={isPrimary}
            onChange={(e) => setIsPrimary(e.target.checked)}
            className="shrink-0 w-4 h-4 rounded-[var(--radius-sm)] accent-[var(--color-primary)] border border-[var(--color-border-strong)] cursor-pointer focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
          />
          <span>{t("emr.problems.primaryToggle")}</span>
        </label>

        <FormField
          label={t("emr.problems.onsetLabel")}
          hint={t("emr.problems.onsetHint")}
          error={dateError ? t("emr.problems.onsetFormat") : undefined}
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              inputMode="numeric"
              placeholder="DD/MM/YYYY"
              value={onsetDate}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              leadingIcon={<Calendar className="w-[var(--icon)] h-[var(--icon)]" />}
              onChange={(e) => {
                setOnsetDate(e.target.value);
                if (dateError) setDateError(false);
              }}
            />
          )}
        </FormField>

        <FormField label={t("emr.problems.noteLabel")}>
          {({ id }) => (
            <Textarea
              id={id}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("emr.problems.notePlaceholder")}
            />
          )}
        </FormField>
      </div>
    </Drawer>
  );
}
