import { Search, Users } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Input } from "../../../components/ui/Input";
import { Skeleton } from "../../../components/ui/Skeleton";
import { cn } from "../../../lib/cn";
import { formatIndianDate, formatIndianMobile } from "../../../lib/format";
import { usePharmacyStore } from "../usePharmacyStore";
import { PatientDetailPane } from "./PatientDetailPane";
import { buildPeople, searchPeople } from "./peopleSelectors";

// Master-detail: person list (searchable by name, mobile or MRN) on the left,
// their pharmacy record on the right. People are derived from sales +
// prescriptions — capturing a name/mobile at billing is what builds this list.
export function PatientsPanel() {
  const { t } = useTranslation();
  const { sales, prescriptions, isLoading } = usePharmacyStore();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const people = buildPeople(sales, prescriptions);
  const filtered = searchPeople(people, query);
  // Auto-select the first match so the pane is never blank while results exist.
  const selected = filtered.find((p) => p.id === selectedId) ?? filtered[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--space-field)] items-start">
      {/* Master list */}
      <section
        aria-label={t("pharmacy.patients.listAria")}
        className="lg:col-span-4 xl:col-span-3 flex flex-col gap-3"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="patients-search"
            className="block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]"
          >
            {t("pharmacy.patients.search")}
          </label>
          <Input
            id="patients-search"
            value={query}
            placeholder={t("pharmacy.patients.searchPlaceholder")}
            leadingIcon={<Search className="w-[var(--icon)] h-[var(--icon)]" />}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-[var(--radius-md)]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] py-4">
            {query
              ? t("pharmacy.patients.noMatches", { query })
              : t("pharmacy.patients.emptyList")}
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5" role="list">
            {filtered.map((p) => {
              const active = selected?.id === p.id;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    aria-current={active || undefined}
                    className={cn(
                      "w-full text-left rounded-[var(--radius-md)] border px-3 py-2",
                      "transition-colors duration-[var(--motion-fast)]",
                      "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                      active
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-2)]",
                    )}
                  >
                    <span className="block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)] whitespace-normal">
                      {p.name}
                    </span>
                    <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                      {p.mobile
                        ? formatIndianMobile(p.mobile)
                        : p.mrn
                          ? t("pharmacy.patients.mrn", { mrn: p.mrn })
                          : t("pharmacy.patients.noMobile")}
                      {" · "}
                      {t("pharmacy.patients.lastVisit", {
                        date: formatIndianDate(new Date(p.lastVisit)),
                      })}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Detail pane */}
      <section
        aria-label={t("pharmacy.patients.detailAria")}
        className="lg:col-span-8 xl:col-span-9 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
      >
        {isLoading ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : selected ? (
          <PatientDetailPane person={selected} />
        ) : (
          <EmptyState
            icon={<Users className="w-8 h-8" />}
            title={t("pharmacy.patients.emptyTitle")}
            description={t("pharmacy.patients.emptyHint")}
          />
        )}
      </section>
    </div>
  );
}
