import { useTranslation } from "react-i18next";
import { StatusPill, type StatusKind } from "../ui/StatusPill";
import type { News2Result, RiskBand } from "../../lib/vitals";

const BAND_TO_KIND: Record<RiskBand, StatusKind> = {
  low: "stable",
  "low-medium": "caution",
  medium: "caution",
  high: "critical",
};

const BAND_KEY = {
  low: "vitals.news.band.low",
  "low-medium": "vitals.news.band.lowMedium",
  medium: "vitals.news.band.medium",
  high: "vitals.news.band.high",
} as const;

// NEWS2 aggregate as a StatusPill (colour + icon + text — never colour alone).
// Marks an incomplete score explicitly so a partial set is never read as a low
// total.
export function News2Badge({
  result,
  className,
}: {
  result: News2Result;
  className?: string;
}) {
  const { t } = useTranslation();
  const band = result.complete ? t(BAND_KEY[result.band]) : t("vitals.news.partial");
  return (
    <StatusPill
      kind={BAND_TO_KIND[result.band]}
      className={className}
      label={
        <span className="tabular-nums">
          {t("vitals.news.label", { score: result.total })} · {band}
        </span>
      }
    />
  );
}
