import { FileSignature, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { StatusPill } from "../../components/ui/StatusPill";
import { cn } from "../../lib/cn";
import { formatIsoDateTime } from "../../lib/format";
import { ChartCard } from "./ChartCard";
import { ClinicalNoteEditor } from "./ClinicalNoteEditor";
import type { ClinicalNote } from "./types";

type ClinicalNotesTabProps = {
  notes: ClinicalNote[];
  clinician: string;
  onSave: (note: ClinicalNote) => void;
  makeId: () => string;
};

export function ClinicalNotesTab({
  notes,
  clinician,
  onSave,
  makeId,
}: ClinicalNotesTabProps) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const sorted = [...notes].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
  const selected =
    sorted.find((n) => n.id === selectedId) ?? sorted[0] ?? null;

  function newNote() {
    const id = makeId();
    const now = new Date().toISOString();
    onSave({
      id,
      templateId: "blank",
      title: t("emr.notes.untitled"),
      subjective: "",
      objective: "",
      assessment: "",
      plan: "",
      status: "draft",
      authorName: clinician,
      updatedAt: now,
    });
    setSelectedId(id);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-[var(--space-section)] items-start">
      {/* History list */}
      <ChartCard
        title={t("emr.notes.history")}
        icon={<FileSignature className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-primary)]" />}
        action={
          <Button
            size="sm"
            variant="primary"
            leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
            onClick={newNote}
          >
            {t("emr.notes.new")}
          </Button>
        }
        bodyClassName="p-0"
      >
        {sorted.length === 0 ? (
          <EmptyState
            className="py-6"
            title={t("emr.notes.emptyTitle")}
            description={t("emr.notes.emptyBody")}
            action={
              <Button
                size="sm"
                variant="primary"
                leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
                onClick={newNote}
              >
                {t("emr.notes.new")}
              </Button>
            }
          />
        ) : (
          <ul className="flex flex-col">
            {sorted.map((n) => {
              const active = selected?.id === n.id;
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(n.id)}
                    aria-current={active || undefined}
                    className={cn(
                      "w-full text-left px-4 py-3 border-b border-[var(--color-border)] flex flex-col gap-1",
                      "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                      "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                      active
                        ? "bg-[var(--color-primary-subtle)]"
                        : "hover:bg-[var(--color-surface-2)]",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)] truncate">
                        {n.title}
                      </span>
                      <StatusPill
                        kind={n.status === "signed" ? "stable" : "pending"}
                        label={t(`emr.notes.status.${n.status}`)}
                      />
                    </span>
                    <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                      {n.authorName} · {formatIsoDateTime(n.updatedAt)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </ChartCard>

      {/* Editor */}
      <ChartCard
        title={selected ? selected.title : t("emr.notes.editorTitle")}
        icon={<FileSignature className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-primary)]" />}
      >
        {selected ? (
          <ClinicalNoteEditor key={selected.id} note={selected} onSave={onSave} />
        ) : (
          <EmptyState
            title={t("emr.notes.selectTitle")}
            description={t("emr.notes.selectBody")}
          />
        )}
      </ChartCard>
    </div>
  );
}
