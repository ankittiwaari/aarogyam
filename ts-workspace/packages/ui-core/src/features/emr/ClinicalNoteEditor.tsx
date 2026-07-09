import { CheckCircle2, Lock, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { formatIsoDateTime, formatTimeShort } from "../../lib/format";
import { NOTE_TEMPLATES } from "./catalog";
import type { ClinicalNote } from "./types";

type Section = "subjective" | "objective" | "assessment" | "plan";
const SECTIONS: Section[] = ["subjective", "objective", "assessment", "plan"];

type ClinicalNoteEditorProps = {
  note: ClinicalNote;
  onSave: (note: ClinicalNote) => void;
};

export function ClinicalNoteEditor({ note, onSave }: ClinicalNoteEditorProps) {
  const { t } = useTranslation();
  const readOnly = note.status === "signed";

  const [title, setTitle] = useState(note.title);
  const [templateId, setTemplateId] = useState(note.templateId);
  const [fields, setFields] = useState<Record<Section, string>>({
    subjective: note.subjective,
    objective: note.objective,
    assessment: note.assessment,
    plan: note.plan,
  });
  const [savedAt, setSavedAt] = useState<string | null>(
    readOnly ? null : note.updatedAt,
  );
  const [confirmSign, setConfirmSign] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<string | null>(null);

  const dirtyRef = useRef(false);

  function build(status: ClinicalNote["status"]): ClinicalNote {
    const now = new Date().toISOString();
    return {
      ...note,
      title: title.trim() || t("emr.notes.untitled"),
      templateId,
      subjective: fields.subjective,
      objective: fields.objective,
      assessment: fields.assessment,
      plan: fields.plan,
      status,
      updatedAt: now,
      signedAt: status === "signed" ? now : note.signedAt,
    };
  }

  // Debounced autosave: a dropped connection mid-note must never lose typed text
  // (§8 autosave). Only runs after the clinician actually edits something.
  useEffect(() => {
    if (readOnly || !dirtyRef.current) return;
    const handle = setTimeout(() => {
      onSave(build("draft"));
      setSavedAt(new Date().toISOString());
    }, 800);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, templateId, fields, readOnly]);

  function edit(section: Section, value: string) {
    dirtyRef.current = true;
    setFields((f) => ({ ...f, [section]: value }));
  }

  function applyTemplate(id: string) {
    const tpl = NOTE_TEMPLATES.find((x) => x.id === id);
    if (!tpl) return;
    dirtyRef.current = true;
    setTemplateId(id);
    setFields({
      subjective: tpl.subjective,
      objective: tpl.objective,
      assessment: tpl.assessment,
      plan: tpl.plan,
    });
  }

  function onTemplatePick(id: string) {
    const hasContent = SECTIONS.some((s) => fields[s].trim() !== "");
    if (hasContent) {
      setPendingTemplate(id);
    } else {
      applyTemplate(id);
    }
  }

  function saveDraft() {
    onSave(build("draft"));
    setSavedAt(new Date().toISOString());
    dirtyRef.current = false;
  }

  function sign() {
    onSave(build("signed"));
    setConfirmSign(false);
    dirtyRef.current = false;
  }

  return (
    <div className="flex flex-col gap-[var(--space-field)]">
      {readOnly && (
        <div
          className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-success-subtle)] px-3 py-2 text-[length:var(--font-size-sm)] text-[var(--color-stable)]"
          role="status"
        >
          <Lock className="w-4 h-4 shrink-0" aria-hidden />
          {t("emr.notes.signedBanner", {
            author: note.authorName,
            time: note.signedAt ? formatIsoDateTime(note.signedAt) : "",
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="note-title">{t("emr.notes.titleLabel")}</Label>
          <Input
            id="note-title"
            value={title}
            readOnly={readOnly}
            onChange={(e) => {
              dirtyRef.current = true;
              setTitle(e.target.value);
            }}
            placeholder={t("emr.notes.titlePlaceholder")}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="note-template">{t("emr.notes.templateLabel")}</Label>
          <Select
            id="note-template"
            value={templateId}
            disabled={readOnly}
            onChange={(e) => onTemplatePick(e.target.value)}
          >
            {NOTE_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {SECTIONS.map((section) => (
        <div key={section} className="flex flex-col gap-1.5">
          <Label htmlFor={`note-${section}`}>
            {t(`emr.notes.sections.${section}`)}
          </Label>
          <Textarea
            id={`note-${section}`}
            rows={section === "plan" || section === "subjective" ? 5 : 4}
            value={fields[section]}
            readOnly={readOnly}
            onChange={(e) => edit(section, e.target.value)}
            placeholder={t(`emr.notes.sectionHints.${section}`)}
          />
        </div>
      ))}

      {!readOnly && (
        <footer className="flex items-center justify-between gap-2 flex-wrap pt-1">
          <span
            className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums"
            aria-live="polite"
          >
            {savedAt
              ? t("emr.notes.savedAt", { time: formatTimeShort(new Date(savedAt)) })
              : t("emr.notes.notSaved")}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              leadingIcon={<Save className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={saveDraft}
            >
              {t("emr.notes.saveDraft")}
            </Button>
            <Button
              variant="primary"
              leadingIcon={<CheckCircle2 className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={() => setConfirmSign(true)}
            >
              {t("emr.notes.sign")}
            </Button>
          </div>
        </footer>
      )}

      {/* Replacing typed content with a template is destructive — confirm. */}
      <Dialog
        open={pendingTemplate !== null}
        onOpenChange={(o) => !o && setPendingTemplate(null)}
        title={t("emr.notes.replaceTitle")}
        description={t("emr.notes.replaceBody")}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingTemplate(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (pendingTemplate) applyTemplate(pendingTemplate);
                setPendingTemplate(null);
              }}
            >
              {t("emr.notes.replaceConfirm")}
            </Button>
          </>
        }
      >
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          {NOTE_TEMPLATES.find((x) => x.id === pendingTemplate)?.name}
        </p>
      </Dialog>

      {/* Signing finalizes the note and makes it read-only. */}
      <Dialog
        open={confirmSign}
        onOpenChange={setConfirmSign}
        title={t("emr.notes.signTitle")}
        description={t("emr.notes.signBody")}
        size="sm"
        dismissable={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmSign(false)}>
              {t("common.cancel")}
            </Button>
            <Button variant="primary" onClick={sign}>
              {t("emr.notes.signConfirm")}
            </Button>
          </>
        }
      >
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          {title.trim() || t("emr.notes.untitled")} · {note.authorName}
        </p>
      </Dialog>
    </div>
  );
}
