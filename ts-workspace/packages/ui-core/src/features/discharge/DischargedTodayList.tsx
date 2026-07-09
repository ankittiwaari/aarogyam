import { ChevronDown, LogOut } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import { formatTimeShort } from "../../lib/format";
import type { DischargePatient } from "./types";

export type DischargedEntry = { patient: DischargePatient; at: Date };

// Session audit trail of patients discharged off the board. Collapsed by default
// so it stays out of the way; confirms the terminal action without a toast (the
// action is irreversible, so an undo toast would be wrong).
export function DischargedTodayList({ entries }: { entries: DischargedEntry[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <section className="mt-4 border-t border-[var(--color-border)] pt-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
      >
        <ChevronDown
          className={cn(
            "w-4 h-4 transition-transform duration-[var(--motion-fast)]",
            open && "rotate-180",
          )}
        />
        <LogOut className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-success)]" />
        {t("discharge.dischargedToday.title", { count: entries.length })}
      </button>

      {open && (
        <ul className="mt-2 flex flex-col gap-1 max-w-[640px]">
          {entries.map(({ patient, at }) => (
            <li
              key={patient.id}
              className="flex items-center justify-between gap-3 px-3 py-2 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] text-[length:var(--font-size-sm)]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="font-[var(--fw-medium)] text-[var(--color-text)] truncate">
                  {patient.name}
                </span>
                <span className="text-[var(--color-text-muted)] tabular-nums shrink-0">
                  {patient.mrn} · {patient.bed}
                </span>
              </span>
              <span className="text-[var(--color-text-secondary)] tabular-nums shrink-0">
                {t("discharge.dischargedToday.at", { time: formatTimeShort(at) })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
