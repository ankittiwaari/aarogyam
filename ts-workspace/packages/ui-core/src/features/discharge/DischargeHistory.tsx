import { FileSearch, Search, X } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Select } from "../../components/ui/Select";
import { DISPOSITION_META, DISPOSITION_ORDER } from "./dischargeDisposition";
import { DischargeHistoryTable } from "./DischargeHistoryTable";
import { DischargeRecordDrawer } from "./DischargeRecordDrawer";
import { DISCHARGE_PARAM } from "./dischargeUrl";
import { makeMockDischargeHistory } from "./mockData";
import type { DischargeDisposition, DischargeRecord } from "./types";

const ALL = "ALL";
type DispositionFilter = DischargeDisposition | typeof ALL;

export function DischargeHistory() {
  const { t } = useTranslation();

  // Synchronous mock today. Swap for a TanStack Query hook once the backend
  // exists — isPending → isLoading, error → an error state with Retry (§9). The
  // shape here is the contract.
  const [records] = useState(makeMockDischargeHistory);
  const isLoading = false;

  const [query, setQuery] = useState("");
  const [disposition, setDisposition] = useState<DispositionFilter>(ALL);
  const [ward, setWard] = useState<string>(ALL);

  // The open record is URL state, so a deep link / refresh / browser Back
  // restores (or closes) the drawer. Derived from ?record, validated against the
  // data so a stale id simply opens nothing rather than erroring.
  const [searchParams, setSearchParams] = useSearchParams();
  const recordId = searchParams.get(DISCHARGE_PARAM.record);
  const selected = recordId
    ? (records.find((r) => r.id === recordId) ?? null)
    : null;

  function openRecord(record: DischargeRecord) {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      // Pin the tab too, so the shared link is self-contained.
      params.set(DISCHARGE_PARAM.tab, "history");
      params.set(DISCHARGE_PARAM.record, record.id);
      return params;
    });
  }

  function closeRecord() {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.delete(DISCHARGE_PARAM.record);
        return params;
      },
      { replace: true },
    );
  }

  const wards = [...new Set(records.map((r) => r.ward))].sort();

  const q = query.trim().toLowerCase();
  const filtered = records
    .filter((r) => {
      const matchesQuery =
        q === "" ||
        r.name.toLowerCase().includes(q) ||
        r.mrn.toLowerCase().includes(q);
      const matchesDisposition =
        disposition === ALL || r.disposition === disposition;
      const matchesWard = ward === ALL || r.ward === ward;
      return matchesQuery && matchesDisposition && matchesWard;
    })
    // Most-recent discharge first — the expected default for a history list.
    .sort((a, b) => b.dischargedAt.getTime() - a.dischargedAt.getTime());

  const hasFilters = q !== "" || disposition !== ALL || ward !== ALL;

  function clearFilters() {
    setQuery("");
    setDisposition(ALL);
    setWard(ALL);
  }

  // No records at all — distinct from "no match" below (nothing to filter, so
  // the filter bar is hidden).
  if (!isLoading && records.length === 0) {
    return (
      <EmptyBlock
        icon={<FileSearch className="w-8 h-8" />}
        message={t("discharge.history.empty")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Filter bar */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5 w-full max-w-[280px]">
          <Label htmlFor="history-search">
            {t("discharge.history.searchLabel")}
          </Label>
          <Input
            id="history-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("discharge.history.searchPlaceholder")}
            leadingIcon={
              <Search className="w-[var(--icon)] h-[var(--icon)]" />
            }
          />
        </div>

        <div className="flex flex-col gap-1.5 w-full max-w-[200px]">
          <Label htmlFor="history-disposition">
            {t("discharge.history.dispositionLabel")}
          </Label>
          <Select
            id="history-disposition"
            value={disposition}
            onChange={(e) => setDisposition(e.target.value as DispositionFilter)}
          >
            <option value={ALL}>{t("discharge.history.all")}</option>
            {DISPOSITION_ORDER.map((d) => (
              <option key={d} value={d}>
                {t(DISPOSITION_META[d].labelKey)}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5 w-full max-w-[200px]">
          <Label htmlFor="history-ward">
            {t("discharge.history.wardLabel")}
          </Label>
          <Select
            id="history-ward"
            value={ward}
            onChange={(e) => setWard(e.target.value)}
          >
            <option value={ALL}>{t("discharge.history.all")}</option>
            {wards.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </Select>
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<X className="w-[var(--icon)] h-[var(--icon)]" />}
            onClick={clearFilters}
          >
            {t("discharge.history.clearFilters")}
          </Button>
        )}
      </div>

      {/* Result count — announced so a filter change is heard, not just seen. */}
      <p
        aria-live="polite"
        className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums"
      >
        {t("discharge.history.count", {
          shown: filtered.length,
          total: records.length,
        })}
      </p>

      {!isLoading && filtered.length === 0 ? (
        <EmptyBlock
          icon={<FileSearch className="w-8 h-8" />}
          message={t("discharge.history.noMatch")}
          action={
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              {t("discharge.history.clearFilters")}
            </Button>
          }
        />
      ) : (
        <DischargeHistoryTable
          records={filtered}
          isLoading={isLoading}
          onView={openRecord}
        />
      )}

      <DischargeRecordDrawer
        open={selected !== null}
        onOpenChange={(o) => {
          if (!o) closeRecord();
        }}
        record={selected}
      />
    </div>
  );
}

function EmptyBlock({
  icon,
  message,
  action,
}: {
  icon: ReactNode;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 text-center border border-dashed border-[var(--color-border-strong)] rounded-[var(--radius-lg)] py-12 px-6">
      <span className="text-[var(--color-text-muted)]">{icon}</span>
      <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
        {message}
      </p>
      {action}
    </div>
  );
}
