import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import {
  APPOINTMENT_STATUS_META,
  type AppointmentStatus,
} from "./appointmentStatus";

type AppointmentStatusBadgeProps = {
  status: AppointmentStatus;
  className?: string;
};

// Appointment status as colour + icon + text (never colour alone — §6/§10),
// mirroring the StatusPill pattern with a domain-specific palette/icon set.
export function AppointmentStatusBadge({
  status,
  className,
}: AppointmentStatusBadgeProps) {
  const { t } = useTranslation();
  const meta = APPOINTMENT_STATUS_META[status];
  const Icon = meta.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-full)]",
        "text-[length:var(--font-size-xs)] font-[var(--fw-medium)] whitespace-nowrap",
        className,
      )}
      style={{ color: meta.fg, backgroundColor: meta.bg }}
    >
      <Icon aria-hidden className="w-3.5 h-3.5 shrink-0" />
      <span>{t(meta.labelKey)}</span>
    </span>
  );
}
