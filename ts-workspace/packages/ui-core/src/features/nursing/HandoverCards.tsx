import {
  AlertTriangle,
  FlaskConical,
  LogOut,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../components/ui/Card";
import type {
  HandoverAdmission,
  HandoverDischarge,
  HandoverIncident,
  HandoverLab,
} from "./types";

type HandoverCardsProps = {
  incidents: HandoverIncident[];
  labs: HandoverLab[];
  admissions: HandoverAdmission[];
  discharges: HandoverDischarge[];
};

export function HandoverCards({
  incidents,
  labs,
  admissions,
  discharges,
}: HandoverCardsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
      <HandoverCard
        icon={AlertTriangle}
        accent="var(--color-critical)"
        title={t("nursing.handover.incidents")}
        count={incidents.length}
      >
        {incidents.map((it) => (
          <HandoverRow
            key={it.id}
            title={`${it.patientName} · ${it.mrn}`}
            meta={it.time}
            body={it.detail}
          />
        ))}
      </HandoverCard>

      <HandoverCard
        icon={FlaskConical}
        accent="var(--color-caution)"
        title={t("nursing.handover.pendingLabs")}
        count={labs.length}
      >
        {labs.map((lab) => (
          <HandoverRow
            key={lab.id}
            title={lab.test}
            meta={lab.orderedAt}
            body={`${lab.patientName} · ${lab.mrn}`}
          />
        ))}
      </HandoverCard>

      <HandoverCard
        icon={UserPlus}
        accent="var(--color-pending)"
        title={t("nursing.handover.newAdmissions")}
        count={admissions.length}
      >
        {admissions.map((adm) => (
          <HandoverRow
            key={adm.id}
            title={`${adm.patientName} · ${adm.mrn}`}
            body={adm.reason}
          />
        ))}
      </HandoverCard>

      <HandoverCard
        icon={LogOut}
        accent="var(--color-stable)"
        title={t("nursing.handover.discharges")}
        count={discharges.length}
      >
        {discharges.map((dis) => (
          <HandoverRow
            key={dis.id}
            title={`${dis.patientName} · ${dis.mrn}`}
            body={dis.note}
          />
        ))}
      </HandoverCard>
    </div>
  );
}

function HandoverCard({
  icon: Icon,
  accent,
  title,
  count,
  children,
}: {
  icon: LucideIcon;
  accent: string;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col">
      <header className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--color-border)]">
        <span className="inline-flex items-center gap-2">
          <Icon aria-hidden className="w-[var(--icon)] h-[var(--icon)]" style={{ color: accent }} />
          <h3 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
            {title}
          </h3>
        </span>
        <span
          className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-1.5 rounded-[var(--radius-full)] text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] tabular-nums"
          style={{ color: accent, backgroundColor: "var(--color-surface-2)" }}
        >
          {count}
        </span>
      </header>
      <ul className="flex flex-col divide-y divide-[var(--color-border)]">
        {children}
      </ul>
    </Card>
  );
}

function HandoverRow({
  title,
  meta,
  body,
}: {
  title: string;
  meta?: string;
  body: string;
}) {
  return (
    <li className="px-4 py-2.5 flex flex-col gap-0.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]">
          {title}
        </span>
        {meta && (
          <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums shrink-0">
            {meta}
          </span>
        )}
      </div>
      <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] leading-[var(--lh-normal)]">
        {body}
      </p>
    </li>
  );
}
