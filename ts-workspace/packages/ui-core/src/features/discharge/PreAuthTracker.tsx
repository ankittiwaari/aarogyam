import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatINR } from "../../lib/format";

type PreAuthTrackerProps = {
  totalRunningBill: number;
  insuranceApprovedAmount: number;
};

type Zone = "ok" | "warn" | "over";

function zoneFor(ratio: number): Zone {
  if (ratio > 1) return "over";
  if (ratio >= 0.8) return "warn";
  return "ok";
}

const ZONE_COLOR: Record<Zone, string> = {
  ok: "var(--color-success)",
  warn: "var(--color-warning)",
  over: "var(--color-danger)",
};

export function PreAuthTracker({
  totalRunningBill,
  insuranceApprovedAmount,
}: PreAuthTrackerProps) {
  const { t } = useTranslation();
  const ratio =
    insuranceApprovedAmount > 0
      ? totalRunningBill / insuranceApprovedAmount
      : 0;
  const zone = zoneFor(ratio);
  const fillPct = Math.min(ratio, 1) * 100;
  const pctLabel = Math.round(ratio * 100);

  return (
    <div className="flex flex-col gap-2">
      {zone === "over" && (
        <div
          role="alert"
          className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded-[var(--radius-md)] bg-[var(--color-danger-subtle)] text-[var(--color-danger)] text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] motion-safe:animate-pulse"
        >
          <AlertTriangle className="w-4 h-4" aria-hidden />
          {t("discharge.financials.limitExceeded")}
        </div>
      )}

      <div className="flex items-center justify-between text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
        <span>{t("discharge.financials.preAuthUsage")}</span>
        <span className="tabular-nums" style={{ color: ZONE_COLOR[zone] }}>
          {t("discharge.financials.percentOfApproved", { percent: pctLabel })}
        </span>
      </div>

      {/* Track = approved amount; fill = bill against it. */}
      <div
        className="h-3 w-full rounded-[var(--radius-full)] bg-[var(--color-surface-2)] overflow-hidden"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={insuranceApprovedAmount}
        aria-valuenow={totalRunningBill}
        aria-label={t("discharge.financials.preAuthUsage")}
      >
        <div
          className="h-full rounded-[var(--radius-full)] transition-[width] duration-[var(--motion)]"
          style={{
            width: `${fillPct}%`,
            backgroundColor: ZONE_COLOR[zone],
          }}
        />
      </div>

      <div className="flex items-center justify-between text-[length:var(--font-size-xs)] tabular-nums">
        <span className="text-[var(--color-text-secondary)]">
          {t("discharge.financials.bill")}:{" "}
          <span className="font-[var(--fw-semibold)] text-[var(--color-text)]">
            {formatINR(totalRunningBill)}
          </span>
        </span>
        <span className="text-[var(--color-text-secondary)]">
          {t("discharge.financials.approved")}:{" "}
          <span className="font-[var(--fw-semibold)] text-[var(--color-text)]">
            {formatINR(insuranceApprovedAmount)}
          </span>
        </span>
      </div>
    </div>
  );
}
