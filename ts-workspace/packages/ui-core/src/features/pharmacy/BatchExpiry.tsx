import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import { formatIndianDate } from "../../lib/format";
import { daysUntil, expiryToneOf } from "./stockStatus";

type BatchExpiryProps = {
  batchNo: string;
  /** ISO `yyyy-MM-dd`. */
  expiryDate: string;
  className?: string;
};

// The one way batch + expiry render wherever a medicine is picked or billed
// (search results, carts, returns, substitution). Tone highlights near expiry,
// but the date and days-left words always carry the meaning — never colour
// alone (§6, §10). Expired batches additionally get an icon + explicit label.
export function BatchExpiry({ batchNo, expiryDate, className }: BatchExpiryProps) {
  const { t } = useTranslation();
  const days = daysUntil(expiryDate);
  const date = formatIndianDate(new Date(expiryDate));
  const expired = days < 0;
  const tone = expiryToneOf(days);
  const toneColor =
    tone === "critical"
      ? "var(--color-critical)"
      : tone === "caution"
        ? "var(--color-caution)"
        : undefined;

  return (
    <span
      className={cn(
        "inline-flex items-center flex-wrap gap-x-1 text-[length:var(--font-size-xs)] tabular-nums",
        "text-[var(--color-text-muted)]",
        className,
      )}
    >
      <span>
        {t("pharmacy.field.batch")} {batchNo}
      </span>
      <span aria-hidden>·</span>
      {expired ? (
        <span
          className="inline-flex items-center gap-1 font-[var(--fw-medium)]"
          style={{ color: toneColor }}
        >
          <AlertTriangle aria-hidden className="w-3 h-3 shrink-0" />
          {t("pharmacy.batchExpiry.expired", { date })}
        </span>
      ) : (
        <span style={toneColor ? { color: toneColor } : undefined}>
          {t("pharmacy.batchExpiry.expires", { date })}
          {tone && ` · ${t("pharmacy.batchExpiry.daysLeft", { days })}`}
        </span>
      )}
    </span>
  );
}
