import {
  CheckCircle2,
  Sparkles,
  User,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import type { BedStatus, Ward } from "../../lib/ipd";
import { RoomCard } from "./RoomCard";

type LegendItem = {
  status: BedStatus;
  icon: LucideIcon;
  swatch: string;
  text: string;
  labelKey:
    | "ipd.bedManagement.legend.vacant"
    | "ipd.bedManagement.legend.occupied"
    | "ipd.bedManagement.legend.cleaning"
    | "ipd.bedManagement.legend.maintenance";
};

const LEGEND: LegendItem[] = [
  {
    status: "VACANT",
    icon: CheckCircle2,
    swatch: "bg-[var(--color-success-subtle)] border-[var(--color-success)]",
    text: "text-[var(--color-success)]",
    labelKey: "ipd.bedManagement.legend.vacant",
  },
  {
    status: "OCCUPIED",
    icon: User,
    swatch: "bg-[var(--color-primary-subtle)] border-[var(--color-primary)]",
    text: "text-[var(--color-primary)]",
    labelKey: "ipd.bedManagement.legend.occupied",
  },
  {
    status: "CLEANING",
    icon: Sparkles,
    swatch: "bg-[var(--color-warning-subtle)] border-[var(--color-warning)]",
    text: "text-[var(--color-warning)]",
    labelKey: "ipd.bedManagement.legend.cleaning",
  },
  {
    status: "MAINTENANCE",
    icon: Wrench,
    swatch: "bg-[var(--color-danger-subtle)] border-[var(--color-danger)]",
    text: "text-[var(--color-danger)]",
    labelKey: "ipd.bedManagement.legend.maintenance",
  },
];

type WardMatrixProps = {
  ward: Ward;
};

export function WardMatrix({ ward }: WardMatrixProps) {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-[var(--space-section)]">
      <header className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-[var(--fw-semibold)] text-[var(--color-text)]">
            {t(ward.nameKey as never)}
          </h2>
          <span className="inline-block text-[length:var(--font-size-xs)] font-[var(--fw-medium)] px-2 py-0.5 rounded-[var(--radius-full)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)]">
            {t(`ipd.bedManagement.wardKind.${ward.kind}`)}
          </span>
        </div>
        <ul
          aria-label={t("ipd.bedManagement.legendLabel")}
          className="flex items-center gap-3 flex-wrap"
        >
          {LEGEND.map((item) => (
            <li
              key={item.status}
              className="inline-flex items-center gap-1.5 text-[length:var(--font-size-xs)]"
            >
              <span
                aria-hidden
                className={cn(
                  "w-4 h-4 rounded-[var(--radius-sm)] border flex items-center justify-center",
                  item.swatch,
                  item.text,
                )}
              >
                <item.icon className="w-2.5 h-2.5" />
              </span>
              <span className="text-[var(--color-text-secondary)]">
                {t(item.labelKey)}
              </span>
            </li>
          ))}
        </ul>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {ward.rooms.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </div>
    </section>
  );
}
