import { useTranslation } from "react-i18next";
import { News2Badge } from "../../components/patterns/News2Badge";
import type { News2Result, VitalKey } from "../../lib/vitals";

const PARAM_LABEL = {
  respRate: "vitals.fields.respRate",
  spo2: "vitals.fields.spo2",
  onOxygen: "vitals.fields.onOxygen",
  systolic: "vitals.fields.systolic",
  heartRate: "vitals.fields.heartRate",
  consciousness: "vitals.fields.consciousness",
  temp: "vitals.fields.temp",
} as const;

const PARAM_ORDER: VitalKey[] = [
  "respRate",
  "spo2",
  "onOxygen",
  "systolic",
  "heartRate",
  "consciousness",
  "temp",
];

const ACTION_KEY = {
  low: "observations.news.action.low",
  "low-medium": "observations.news.action.lowMedium",
  medium: "observations.news.action.medium",
  high: "observations.news.action.high",
} as const;

const BAND_ACCENT = {
  low: "var(--color-stable)",
  "low-medium": "var(--color-caution)",
  medium: "var(--color-caution)",
  high: "var(--color-critical)",
} as const;

function subScoreStyle(score: number): { fg: string; bg: string } {
  if (score >= 3) return { fg: "var(--color-critical)", bg: "var(--color-danger-subtle)" };
  if (score >= 1) return { fg: "var(--color-caution)", bg: "var(--color-warning-subtle)" };
  return { fg: "var(--color-stable)", bg: "var(--color-success-subtle)" };
}

// Live NEWS2 readout shown above the capture form: a prominent aggregate, the
// escalation guidance, and the per-parameter breakdown so the nurse sees exactly
// which observation is driving the score. Colour is always paired with text.
export function News2Panel({ result }: { result: News2Result }) {
  const { t } = useTranslation();

  return (
    <section
      aria-label={t("observations.news.title")}
      className="rounded-[var(--radius-lg)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] overflow-hidden"
      style={{ borderLeft: `4px solid ${BAND_ACCENT[result.band]}` }}
    >
      <div className="flex flex-wrap items-stretch gap-x-6 gap-y-3 p-4">
        {/* Score + guidance */}
        <div className="flex items-center gap-4 min-w-[240px] flex-1">
          <div className="flex flex-col items-center justify-center shrink-0">
            <span
              className="text-4xl font-[var(--fw-semibold)] tabular-nums leading-none"
              style={{ color: BAND_ACCENT[result.band] }}
            >
              {result.total}
            </span>
            <span className="mt-1 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
              {t("observations.news.title")}
            </span>
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <News2Badge result={result} />
            <p
              className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]"
              role="status"
              aria-live="polite"
            >
              {result.complete
                ? t(ACTION_KEY[result.band])
                : `${t(ACTION_KEY[result.band])} ${t("observations.news.partialNote")}`}
            </p>
          </div>
        </div>

        {/* Per-parameter breakdown */}
        <dl className="flex flex-wrap items-start gap-x-4 gap-y-2 content-start">
          {PARAM_ORDER.map((key) => {
            const score = result.byParam[key];
            const present = score != null;
            const style = present ? subScoreStyle(score) : null;
            return (
              <div key={key} className="flex flex-col items-center gap-1 w-16">
                <dt className="text-[length:10px] uppercase tracking-wide text-[var(--color-text-muted)] text-center leading-tight">
                  {t(PARAM_LABEL[key])}
                </dt>
                <dd>
                  {present && style ? (
                    <span
                      className="inline-flex items-center justify-center min-w-7 h-6 px-1.5 rounded-[var(--radius-sm)] text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] tabular-nums"
                      style={{ color: style.fg, backgroundColor: style.bg }}
                    >
                      +{score}
                    </span>
                  ) : (
                    <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                      —
                    </span>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
