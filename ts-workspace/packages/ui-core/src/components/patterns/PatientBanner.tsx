import {
  Ban,
  Bed,
  Bug,
  ShieldAlert,
  ShieldQuestion,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";

export type BannerSex = "male" | "female" | "other";
export type BannerAlertKind =
  | "isolation"
  | "fall_risk"
  | "dnr"
  | "infection"
  | "other";

export interface BannerAlert {
  kind: BannerAlertKind;
  label: string;
}

type AlertTone = "critical" | "caution";

const ALERT_META: Record<
  BannerAlertKind,
  { icon: LucideIcon; tone: AlertTone }
> = {
  isolation: { icon: ShieldAlert, tone: "critical" },
  dnr: { icon: Ban, tone: "critical" },
  infection: { icon: Bug, tone: "caution" },
  fall_risk: { icon: TriangleAlert, tone: "caution" },
  other: { icon: TriangleAlert, tone: "caution" },
};

const TONE_STYLE: Record<AlertTone, { fg: string; bg: string }> = {
  critical: { fg: "var(--color-critical)", bg: "var(--color-danger-subtle)" },
  caution: { fg: "var(--color-caution)", bg: "var(--color-warning-subtle)" },
};

export interface PatientBannerProps {
  name: string;
  honorific?: string;
  ageDisplay: string; // e.g. "34Y", "8M"
  sex: BannerSex;
  uhid: string;
  abha?: string;
  ward?: string;
  bed?: string;
  encounterLabel?: string; // "OPD" / "IPD No. 4412"
  // Allergy substances. "unknown" → render an explicit "not recorded" chip;
  // never render "no allergies" (§6).
  allergies: string[] | "unknown";
  alerts?: BannerAlert[];
  actions?: ReactNode;
  className?: string;
}

// Persistent identity strip for any patient-scoped screen (CLAUDE.md §6). Shows
// ≥2 identifiers, allergies (explicit even when unknown), and alert chips. Sticks
// under the top bar and never collapses on clinical screens.
export function PatientBanner({
  name,
  honorific,
  ageDisplay,
  sex,
  uhid,
  abha,
  ward,
  bed,
  encounterLabel,
  allergies,
  alerts = [],
  actions,
  className,
}: PatientBannerProps) {
  const { t } = useTranslation();
  const sexShort = t(`patientBanner.sexShort.${sex}`);
  const allergiesKnown = allergies !== "unknown" && allergies.length > 0;

  return (
    <section
      aria-label={t("patientBanner.label", { name })}
      className={cn(
        "sticky top-14 z-[var(--z-sticky)] mb-[var(--space-section)]",
        "bg-[var(--color-surface)] border border-[var(--color-border-strong)]",
        "rounded-[var(--radius-lg)] shadow-[var(--shadow-sm)]",
        "px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2",
        className,
      )}
    >
      {/* Identity: name + age/sex + UHID always together. */}
      <div className="flex flex-col gap-0.5 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-lg font-[var(--fw-semibold)] text-[var(--color-text)] leading-[var(--lh-tight)]">
            {honorific ? `${honorific} ` : ""}
            {name}
          </span>
          <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
            {ageDisplay} / {sexShort}
          </span>
        </div>
        <div className="flex items-center gap-x-3 gap-y-0.5 flex-wrap text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
          <span className="tabular-nums">
            <span className="text-[var(--color-text-muted)]">
              {t("patientBanner.uhid")}{" "}
            </span>
            <span className="font-[var(--fw-medium)] text-[var(--color-text)]">
              {uhid}
            </span>
          </span>
          {abha && (
            <span className="tabular-nums">
              <span className="text-[var(--color-text-muted)]">
                {t("patientBanner.abha")}{" "}
              </span>
              {abha}
            </span>
          )}
          {(ward || bed) && (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Bed
                aria-hidden
                className="w-3.5 h-3.5 text-[var(--color-text-muted)]"
              />
              {[ward, bed].filter(Boolean).join(" · ")}
            </span>
          )}
          {encounterLabel && (
            <span className="text-[var(--color-text-muted)]">
              {encounterLabel}
            </span>
          )}
        </div>
      </div>

      {/* Safety chips: allergies first, then alerts. Allergies never truncate. */}
      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
        {allergiesKnown ? (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-md)] text-[length:var(--font-size-xs)] font-[var(--fw-semibold)]"
            style={{
              color: "var(--color-critical)",
              backgroundColor: "var(--color-danger-subtle)",
            }}
          >
            <TriangleAlert aria-hidden className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t("patientBanner.allergies")}:{" "}
              {(allergies as string[]).join(", ")}
            </span>
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-md)] text-[length:var(--font-size-xs)] font-[var(--fw-medium)]"
            style={{
              color: "var(--color-neutral)",
              backgroundColor: "var(--color-surface-2)",
            }}
          >
            <ShieldQuestion aria-hidden className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t("patientBanner.allergies")}:{" "}
              {t("patientBanner.allergiesUnknown")}
            </span>
          </span>
        )}

        {alerts.map((alert, i) => {
          const meta = ALERT_META[alert.kind];
          const Icon = meta.icon;
          const tone = TONE_STYLE[meta.tone];
          return (
            <span
              key={`${alert.kind}-${i}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-md)] text-[length:var(--font-size-xs)] font-[var(--fw-medium)]"
              style={{ color: tone.fg, backgroundColor: tone.bg }}
            >
              <Icon aria-hidden className="w-3.5 h-3.5 shrink-0" />
              <span>{alert.label}</span>
            </span>
          );
        })}
      </div>

      {actions && (
        <div className="flex items-center gap-2 ml-auto shrink-0">{actions}</div>
      )}
    </section>
  );
}
