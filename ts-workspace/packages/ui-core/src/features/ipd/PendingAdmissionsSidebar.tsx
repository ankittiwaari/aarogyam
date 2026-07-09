import { Inbox } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Patient } from "../../lib/ipd";
import { AdmissionCard } from "./AdmissionCard";

type PendingAdmissionsSidebarProps = {
  patients: Patient[];
};

export function PendingAdmissionsSidebar({
  patients,
}: PendingAdmissionsSidebarProps) {
  const { t } = useTranslation();

  return (
    <aside
      aria-label={t("ipd.bedManagement.pendingAdmissions")}
      className="w-80 shrink-0 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-sm)] flex flex-col self-start sticky top-[calc(3.5rem+1rem)] max-h-[calc(100vh-6rem)]"
    >
      <header className="px-4 py-3 border-b border-[var(--color-border)]">
        <h2 className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {t("ipd.bedManagement.pendingAdmissions")}
        </h2>
        <p className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums mt-0.5">
          {t("ipd.bedManagement.pendingCount", { count: patients.length })}
        </p>
      </header>

      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {patients.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center gap-2 py-8 text-[var(--color-text-muted)]">
            <Inbox aria-hidden className="w-8 h-8" />
            <p className="text-[length:var(--font-size-sm)]">
              {t("ipd.bedManagement.noAdmissions")}
            </p>
          </div>
        ) : (
          patients.map((patient) => (
            <AdmissionCard key={patient.id} patient={patient} />
          ))
        )}
      </div>
    </aside>
  );
}
