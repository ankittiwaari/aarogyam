import { Activity, Beaker, Zap, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import type { AlertType, Patient } from "./types";

// NEWS score at or above this is treated as critical (escalation threshold).
const NEWS_CRITICAL = 5;

type AlertMeta = {
  icon: LucideIcon;
  color: string;
  labelKey:
    | "nursing.alerts.statOrder"
    | "nursing.alerts.criticalVital"
    | "nursing.alerts.abnormalLab";
};

const ALERT_META: Record<AlertType, AlertMeta> = {
  STAT_ORDER: {
    icon: Zap,
    color: "var(--color-critical)",
    labelKey: "nursing.alerts.statOrder",
  },
  CRITICAL_VITAL: {
    icon: Activity,
    color: "var(--color-critical)",
    labelKey: "nursing.alerts.criticalVital",
  },
  ABNORMAL_LAB: {
    icon: Beaker,
    color: "var(--color-caution)",
    labelKey: "nursing.alerts.abnormalLab",
  },
};

type PatientAlertBadgesProps = {
  patient: Patient;
  // Larger glyphs for spacious contexts (e.g. handover cards).
  showBed?: boolean;
  className?: string;
};

export function PatientAlertBadges({
  patient,
  showBed = false,
  className,
}: PatientAlertBadgesProps) {
  const { t } = useTranslation();
  const isCritical = patient.newsScore >= NEWS_CRITICAL;

  return (
    <span className={cn("inline-flex items-center gap-2 min-w-0", className)}>
      <span className="font-[var(--fw-semibold)] text-[var(--color-text)] truncate">
        {patient.name}
      </span>
      {showBed && (
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums shrink-0">
          {patient.bed}
        </span>
      )}

      {/* NEWS badge — colour + number + aria text (never colour alone). Pulse is
          motion-safe so reduced-motion users get a static badge. */}
      {patient.newsScore >= NEWS_CRITICAL ? (
        <span
          aria-label={t("nursing.news.critical", { score: patient.newsScore })}
          title={t("nursing.news.critical", { score: patient.newsScore })}
          className="shrink-0 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-[var(--radius-full)] bg-[var(--color-danger)] text-white text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] tabular-nums motion-safe:animate-pulse"
        >
          {patient.newsScore}
        </span>
      ) : (
        <span
          aria-label={t("nursing.news.normal", { score: patient.newsScore })}
          title={t("nursing.news.normal", { score: patient.newsScore })}
          className="shrink-0 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-[var(--radius-full)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] text-[length:var(--font-size-xs)] font-[var(--fw-medium)] tabular-nums"
        >
          {patient.newsScore}
        </span>
      )}
      {isCritical && (
        <span className="sr-only">{t("nursing.news.srCritical")}</span>
      )}

      {patient.alerts.map((alert, i) => {
        const meta = ALERT_META[alert.type];
        const Icon = meta.icon;
        const label = `${t(meta.labelKey)}: ${alert.message}`;
        return (
          <span
            key={`${alert.type}-${i}`}
            role="img"
            aria-label={label}
            title={label}
            className="shrink-0 inline-flex"
            style={{ color: meta.color }}
          >
            <Icon className="w-4 h-4" />
          </span>
        );
      })}
    </span>
  );
}
