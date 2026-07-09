import {
  CheckCircle2,
  ListChecks,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { EmptyState } from "../../components/ui/EmptyState";
import { cn } from "../../lib/cn";
import { formatIsoDateTime } from "../../lib/format";
import { ProblemStatusBadge } from "./badges";
import { ProblemDrawer } from "./ProblemDrawer";
import type { Problem, ProblemStatus } from "./types";

type Filter = "all" | ProblemStatus;
const FILTERS: Filter[] = ["all", "active", "chronic", "resolved"];
const STATUS_ORDER: Record<ProblemStatus, number> = {
  active: 0,
  chronic: 1,
  resolved: 2,
};

type ProblemListTabProps = {
  problems: Problem[];
  clinician: string;
  onSave: (problem: Problem) => void;
  onRemove: (id: string) => void;
  makeId: () => string;
};

export function ProblemListTab({
  problems,
  clinician,
  onSave,
  onRemove,
  makeId,
}: ProblemListTabProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<Filter>("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Problem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Problem | null>(null);

  const visible = problems
    .filter((p) => filter === "all" || p.status === filter)
    .sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
      if (a.status !== b.status) return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      return a.name.localeCompare(b.name);
    });

  function openAdd() {
    setEditing(null);
    setDrawerOpen(true);
  }
  function openEdit(p: Problem) {
    setEditing(p);
    setDrawerOpen(true);
  }
  function toggleResolved(p: Problem) {
    onSave({ ...p, status: p.status === "resolved" ? "active" : "resolved", isPrimary: false });
  }
  function makePrimary(p: Problem) {
    onSave({ ...p, isPrimary: true });
  }

  return (
    <div className="flex flex-col gap-[var(--space-field)]">
      {/* Toolbar: status filter + add */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div role="group" aria-label={t("emr.problems.filterLabel")} className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 min-h-[var(--tap-min)] rounded-[var(--radius-md)] border text-[length:var(--font-size-sm)]",
                "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                filter === f
                  ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-[var(--fw-medium)]"
                  : "border-[var(--color-border-strong)] text-[var(--color-text)] hover:bg-[var(--color-surface-2)]",
              )}
            >
              {t(`emr.problems.filter.${f}`)}
            </button>
          ))}
        </div>
        <Button
          variant="primary"
          leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
          onClick={openAdd}
        >
          {t("emr.problems.add")}
        </Button>
      </div>

      {visible.length === 0 ? (
        <div className="border border-[var(--color-border)] rounded-[var(--radius-lg)]">
          <EmptyState
            icon={<ListChecks className="w-8 h-8" />}
            title={
              problems.length === 0
                ? t("emr.problems.emptyTitle")
                : t("emr.problems.noMatchTitle")
            }
            description={
              problems.length === 0 ? t("emr.problems.emptyBody") : undefined
            }
            action={
              problems.length === 0 ? (
                <Button
                  variant="primary"
                  leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
                  onClick={openAdd}
                >
                  {t("emr.problems.add")}
                </Button>
              ) : (
                <Button variant="ghost" onClick={() => setFilter("all")}>
                  {t("emr.problems.clearFilter")}
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
          <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
            <thead>
              <tr className="bg-[var(--color-surface-2)] text-left">
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
                  {t("emr.problems.col.problem")}
                </th>
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
                  {t("emr.problems.col.status")}
                </th>
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)] tabular-nums">
                  {t("emr.problems.col.onset")}
                </th>
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
                  {t("emr.problems.col.recorded")}
                </th>
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)] text-right">
                  {t("emr.problems.col.actions")}
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id} className="border-t border-[var(--color-border)] align-top">
                  <td className="px-3 py-2.5">
                    <div className="flex flex-col gap-0.5">
                      <span className="flex items-center gap-2">
                        {p.isPrimary && (
                          <span className="inline-flex items-center gap-1 text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] text-[var(--color-primary)] uppercase">
                            <Star className="w-3 h-3 fill-current" aria-hidden />
                            {t("emr.problems.primary")}
                          </span>
                        )}
                        <span className="font-[var(--fw-medium)] text-[var(--color-text)]">{p.name}</span>
                      </span>
                      <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                        {p.code}
                      </span>
                      {p.note && (
                        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
                          {p.note}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <ProblemStatusBadge status={p.status} />
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-[var(--color-text-secondary)]">
                    {p.onsetDate ?? "—"}
                  </td>
                  <td className="px-3 py-2.5 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                    {p.recordedBy}
                    <br />
                    {formatIsoDateTime(p.recordedAt)}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-end gap-1">
                      {!p.isPrimary && p.status !== "resolved" && (
                        <RowAction
                          label={t("emr.problems.setPrimary")}
                          onClick={() => makePrimary(p)}
                        >
                          <Star className="w-4 h-4" />
                        </RowAction>
                      )}
                      <RowAction
                        label={
                          p.status === "resolved"
                            ? t("emr.problems.reactivate")
                            : t("emr.problems.resolve")
                        }
                        onClick={() => toggleResolved(p)}
                      >
                        {p.status === "resolved" ? (
                          <RotateCcw className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                      </RowAction>
                      <RowAction label={t("emr.problems.edit")} onClick={() => openEdit(p)}>
                        <Pencil className="w-4 h-4" />
                      </RowAction>
                      <RowAction
                        label={t("emr.problems.delete")}
                        danger
                        onClick={() => setConfirmDelete(p)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </RowAction>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {drawerOpen && (
        <ProblemDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          initial={editing}
          clinician={clinician}
          onSave={onSave}
          makeId={makeId}
        />
      )}

      <Dialog
        open={confirmDelete !== null}
        onOpenChange={(o) => !o && setConfirmDelete(null)}
        title={t("emr.problems.deleteTitle")}
        size="sm"
        dismissable={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (confirmDelete) onRemove(confirmDelete.id);
                setConfirmDelete(null);
              }}
            >
              {t("emr.problems.deleteConfirm")}
            </Button>
          </>
        }
      >
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          {t("emr.problems.deleteBody", { name: confirmDelete?.name ?? "" })}
        </p>
      </Dialog>
    </div>
  );
}

function RowAction({
  label,
  danger,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-md)] border bg-[var(--color-surface)]",
        "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
        "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
        danger
          ? "border-[var(--color-border-strong)] text-[var(--color-danger)] hover:bg-[var(--color-danger-subtle)]"
          : "border-[var(--color-border-strong)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)]",
      )}
    >
      {children}
    </button>
  );
}
