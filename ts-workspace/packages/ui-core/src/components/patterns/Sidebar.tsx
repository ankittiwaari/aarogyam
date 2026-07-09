import {
  Activity,
  BedDouble,
  Calculator,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  FileText,
  Gauge,
  HeartPulse,
  LayoutDashboard,
  ListOrdered,
  Microscope,
  Pill,
  Stethoscope,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { cn } from "../../lib/cn";

type NavItem = {
  to: string | null; // null = disabled placeholder for future routes
  icon: LucideIcon;
  labelKey:
    | "shell.nav.dashboard"
    | "shell.nav.registration"
    | "shell.nav.appointments"
    | "shell.nav.queue"
    | "shell.nav.ipd"
    | "shell.nav.nursing"
    | "shell.nav.observations"
    | "shell.nav.diagnostics"
    | "shell.nav.discharge"
    | "shell.nav.emr"
    | "shell.nav.pharmacy"
    | "shell.nav.icu"
    | "shell.nav.billing"
    | "shell.nav.tpa"
    | "shell.nav.reports";
};

const ITEMS: NavItem[] = [
  { to: "/", icon: LayoutDashboard, labelKey: "shell.nav.dashboard" },
  { to: "/registration", icon: UserPlus, labelKey: "shell.nav.registration" },
  { to: "/appointments", icon: CalendarClock, labelKey: "shell.nav.appointments" },
  { to: "/queue", icon: ListOrdered, labelKey: "shell.nav.queue" },
  { to: "/ipd", icon: BedDouble, labelKey: "shell.nav.ipd" },
  { to: "/nursing", icon: Activity, labelKey: "shell.nav.nursing" },
  { to: "/observations", icon: Gauge, labelKey: "shell.nav.observations" },
  { to: "/diagnostics", icon: Microscope, labelKey: "shell.nav.diagnostics" },
  { to: "/emr", icon: ClipboardList, labelKey: "shell.nav.emr" },
  { to: "/discharge", icon: ClipboardCheck, labelKey: "shell.nav.discharge" },
  { to: "/pharmacy", icon: Pill, labelKey: "shell.nav.pharmacy" },
  { to: null, icon: HeartPulse, labelKey: "shell.nav.icu" },
  { to: null, icon: Calculator, labelKey: "shell.nav.billing" },
  { to: null, icon: Stethoscope, labelKey: "shell.nav.tpa" },
  { to: null, icon: FileText, labelKey: "shell.nav.reports" },
];

export function Sidebar() {
  const { t } = useTranslation();

  return (
    <aside
      className="hidden md:flex w-60 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] sticky top-14 self-start"
      style={{ height: "calc(100vh - 3.5rem)" }}
    >
      <nav
        aria-label={t("shell.nav.dashboard")}
        className="flex-1 overflow-y-auto py-3"
      >
        <ul className="flex flex-col gap-0.5 px-2">
          {ITEMS.map(({ to, icon: Icon, labelKey }) => (
            <li key={labelKey}>
              {to ? (
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    cn(
                      "group relative flex items-center gap-3 pl-3 pr-2 rounded-[var(--radius-md)]",
                      "min-h-[var(--tap-min)] text-[length:var(--font-size-sm)]",
                      "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                      "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                      isActive
                        ? "bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-[var(--fw-semibold)]"
                        : "text-[var(--color-text)] hover:bg-[var(--color-surface-2)]",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden
                          className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-[var(--color-primary)]"
                        />
                      )}
                      <Icon
                        aria-hidden
                        className="w-[var(--icon)] h-[var(--icon)] shrink-0"
                      />
                      <span className="truncate">{t(labelKey)}</span>
                    </>
                  )}
                </NavLink>
              ) : (
                <span
                  aria-disabled="true"
                  title={t("shell.nav.comingSoon")}
                  className={cn(
                    "flex items-center gap-3 pl-3 pr-2 rounded-[var(--radius-md)]",
                    "min-h-[var(--tap-min)] text-[length:var(--font-size-sm)]",
                    "text-[var(--color-text-muted)] cursor-not-allowed opacity-70",
                  )}
                >
                  <Icon
                    aria-hidden
                    className="w-[var(--icon)] h-[var(--icon)] shrink-0"
                  />
                  <span className="truncate">{t(labelKey)}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
