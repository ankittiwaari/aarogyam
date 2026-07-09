import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { EmptyState } from "../../components/ui/EmptyState";
import { Input } from "../../components/ui/Input";
import { cn } from "../../lib/cn";
import { formatIsoTime } from "../../lib/format";
import { computeNews2, type RiskBand, type VitalsReading } from "../../lib/vitals";
import type { WardPatient } from "./ward";

// Ward clock for "observation due" cues (mock day). Real app: use Date.now().
const WARD_NOW = new Date("2026-06-19T10:00:00").getTime();
const OBS_DUE_HOURS = 4;

const BAND_STYLE: Record<RiskBand, { fg: string; bg: string }> = {
  low: { fg: "var(--color-stable)", bg: "var(--color-success-subtle)" },
  "low-medium": { fg: "var(--color-caution)", bg: "var(--color-warning-subtle)" },
  medium: { fg: "var(--color-caution)", bg: "var(--color-warning-subtle)" },
  high: { fg: "var(--color-critical)", bg: "var(--color-danger-subtle)" },
};

type Row = {
  patient: WardPatient;
  total: number;
  band: RiskBand;
  lastAt?: string;
  dueHours: number;
};

type WardRosterProps = {
  patients: WardPatient[];
  readingsByPatient: Record<string, VitalsReading[]>;
  selectedId: string;
  onSelect: (id: string) => void;
};

export function WardRoster({
  patients,
  readingsByPatient,
  selectedId,
  onSelect,
}: WardRosterProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const rows: Row[] = patients
    .map((patient) => {
      const readings = readingsByPatient[patient.id] ?? [];
      const latest = readings[0];
      const score = computeNews2(latest ?? {});
      const dueHours = latest
        ? (WARD_NOW - new Date(latest.recordedAt).getTime()) / 3_600_000
        : Infinity;
      return {
        patient,
        total: latest ? score.total : -1,
        band: score.band,
        lastAt: latest?.recordedAt,
        dueHours,
      };
    })
    .filter(({ patient }) => {
      if (!q) return true;
      return (
        patient.name.toLowerCase().includes(q) ||
        (patient.bed ?? "").toLowerCase().includes(q) ||
        patient.uhid.toLowerCase().includes(q)
      );
    })
    // Most urgent first (highest NEWS2), then by bed for a stable order.
    .sort((a, b) => b.total - a.total || (a.patient.bed ?? "").localeCompare(b.patient.bed ?? ""));

  function move(delta: number) {
    if (rows.length === 0) return;
    const idx = rows.findIndex((r) => r.patient.id === selectedId);
    const next = idx < 0 ? 0 : Math.min(Math.max(idx + delta, 0), rows.length - 1);
    onSelect(rows[next].patient.id);
  }

  return (
    <aside
      aria-label={t("observations.roster.title")}
      className="flex flex-col gap-2 lg:sticky lg:top-[5rem] lg:max-h-[calc(100vh-6rem)]"
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          move(1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          move(-1);
        }
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {t("observations.roster.title")}
        </h2>
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
          {t("observations.roster.count", { count: rows.length })}
        </span>
      </div>

      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("observations.roster.searchPlaceholder")}
        aria-label={t("observations.roster.searchPlaceholder")}
      />

      <ul className="flex flex-col gap-1 overflow-y-auto" role="list">
        {rows.length === 0 && (
          <li>
            <EmptyState className="py-6" title={t("observations.roster.noMatch")} />
          </li>
        )}
        {rows.map((row) => {
          const { patient } = row;
          const active = patient.id === selectedId;
          const due = row.dueHours >= OBS_DUE_HOURS;
          const hasScore = row.total >= 0;
          const style = BAND_STYLE[row.band];
          const allergyKnown =
            patient.allergies !== "unknown" && patient.allergies.length > 0;
          return (
            <li key={patient.id}>
              <button
                type="button"
                onClick={() => onSelect(patient.id)}
                aria-current={active || undefined}
                className={cn(
                  "w-full text-left rounded-[var(--radius-md)] border px-3 py-2.5 flex items-center gap-3",
                  "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                  "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-2)]",
                )}
              >
                {/* NEWS2 score — colour + number + aria text. */}
                <span
                  aria-label={
                    hasScore
                      ? t("vitals.news.label", { score: row.total })
                      : t("observations.roster.noObs")
                  }
                  className="shrink-0 inline-flex flex-col items-center justify-center w-10 h-10 rounded-[var(--radius-md)] tabular-nums"
                  style={
                    hasScore
                      ? { color: style.fg, backgroundColor: style.bg }
                      : { color: "var(--color-text-muted)", backgroundColor: "var(--color-surface-2)" }
                  }
                >
                  <span className="text-[length:10px] uppercase tracking-wide leading-none">
                    NEWS
                  </span>
                  <span className="text-base font-[var(--fw-semibold)] leading-none mt-0.5">
                    {hasScore ? row.total : "—"}
                  </span>
                </span>

                <span className="flex flex-col gap-0.5 min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)] truncate">
                      {patient.name}
                    </span>
                    <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums shrink-0">
                      {patient.ageDisplay} / {t(`patientBanner.sexShort.${patient.sex}`)}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] min-w-0">
                    <span className="truncate tabular-nums">{patient.bed}</span>
                    {allergyKnown && (
                      <TriangleAlert
                        className="w-3.5 h-3.5 shrink-0 text-[var(--color-danger)]"
                        aria-label={t("patientBanner.allergies")}
                      />
                    )}
                  </span>
                  <span className="flex items-center gap-2 text-[length:var(--font-size-xs)]">
                    <span className="text-[var(--color-text-muted)] tabular-nums">
                      {row.lastAt
                        ? t("observations.roster.lastObs", { time: formatIsoTime(row.lastAt) })
                        : t("observations.roster.noObs")}
                    </span>
                    {due && (
                      <span className="inline-flex items-center px-1.5 rounded-[var(--radius-full)] bg-[var(--color-warning-subtle)] text-[var(--color-caution)] font-[var(--fw-medium)]">
                        {t("observations.roster.due")}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
