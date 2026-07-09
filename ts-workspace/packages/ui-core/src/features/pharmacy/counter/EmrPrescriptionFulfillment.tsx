import { CheckCircle2, ClipboardList, Inbox } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Skeleton } from "../../../components/ui/Skeleton";
import { StatusPill } from "../../../components/ui/StatusPill";
import { cn } from "../../../lib/cn";
import { formatINR } from "../../../lib/format";
import { minutesSince, waitKind } from "../stockStatus";
import type { Prescription, SaleRecord } from "../types";
import { usePharmacyStore } from "../usePharmacyStore";
import { DispensingCart } from "./DispensingCart";

function waitLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export function EmrPrescriptionFulfillment() {
  const { t } = useTranslation();
  const { prescriptions, isLoading } = usePharmacyStore();

  const pending = prescriptions.filter((p) => p.status !== "FULFILLED");

  const [selectedId, setSelectedId] = useState<string>(() => pending[0]?.id ?? "");
  const [lastSale, setLastSale] = useState<SaleRecord | null>(null);

  const selected = prescriptions.find((p) => p.id === selectedId);

  function handleDispensed(sale: SaleRecord) {
    setLastSale(sale);
  }

  function dispenseNext() {
    setLastSale(null);
    const next = prescriptions.find((p) => p.status !== "FULFILLED" && p.id !== selectedId);
    setSelectedId(next?.id ?? "");
  }

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Left: pending queue */}
      <aside className="col-span-12 lg:col-span-4 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text-secondary)] uppercase tracking-wide">
            {t("pharmacy.queue.title")}
          </h2>
          <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
            {t("pharmacy.queue.count", { count: pending.length })}
          </span>
        </div>

        <div className="flex flex-col gap-2 max-h-[640px] overflow-y-auto pr-1">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-3">
                <Skeleton className="h-4 w-2/3 mb-2" />
                <Skeleton className="h-3 w-1/2" />
              </Card>
            ))
          ) : pending.length === 0 ? (
            <Card className="p-6 text-center flex flex-col items-center gap-2">
              <Inbox className="w-8 h-8 text-[var(--color-text-muted)]" />
              <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
                {t("pharmacy.queue.empty")}
              </p>
            </Card>
          ) : (
            pending.map((rx) => (
              <PrescriptionQueueCard
                key={rx.id}
                rx={rx}
                selected={rx.id === selectedId}
                onSelect={() => {
                  setSelectedId(rx.id);
                  setLastSale(null);
                }}
              />
            ))
          )}
        </div>
      </aside>

      {/* Right: dispensing cart / success */}
      <section className="col-span-12 lg:col-span-8">
        <Card className="p-4 min-h-[480px] flex flex-col">
          {lastSale ? (
            <DispenseSuccess sale={lastSale} onNext={dispenseNext} />
          ) : selected ? (
            <DispensingCart key={selected.id} prescription={selected} onDispensed={handleDispensed} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
              <ClipboardList className="w-10 h-10 text-[var(--color-text-muted)]" />
              <p className="text-[var(--color-text-secondary)]">
                {t("pharmacy.cart.selectPrompt")}
              </p>
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}

function PrescriptionQueueCard({
  rx,
  selected,
  onSelect,
}: {
  rx: Prescription;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t } = useTranslation();
  const minutes = minutesSince(rx.createdAt);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected || undefined}
      className={cn(
        "w-full text-left rounded-[var(--radius-lg)] border p-3 transition-colors duration-[var(--motion-fast)]",
        "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
        selected
          ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)]"
          : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-2)]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-[var(--fw-semibold)] text-[var(--color-text)] truncate">
            {rx.patientName}
          </div>
          <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
            {rx.mrn}
          </div>
        </div>
        <StatusPill kind={waitKind(minutes)} label={waitLabel(minutes)} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] truncate">
          {rx.ward}
        </span>
        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums whitespace-nowrap">
          {t("pharmacy.queue.itemCount", { count: rx.items.length })}
        </span>
      </div>
    </button>
  );
}

function DispenseSuccess({ sale, onNext }: { sale: SaleRecord; onNext: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-8">
      <div className="w-14 h-14 rounded-[var(--radius-full)] bg-[var(--color-success-subtle)] flex items-center justify-center">
        <CheckCircle2 className="w-8 h-8 text-[var(--color-success)]" />
      </div>
      <div>
        <h3 className="text-lg font-[var(--fw-semibold)] text-[var(--color-text)]">
          {t("pharmacy.dispensed.title")}
        </h3>
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] mt-1">
          {t("pharmacy.dispensed.invoice", { no: sale.invoiceNo })}
        </p>
      </div>
      <dl className="text-[length:var(--font-size-sm)] flex flex-col gap-1 min-w-[220px]">
        {sale.patientName && (
          <div className="flex justify-between gap-6">
            <dt className="text-[var(--color-text-muted)]">{t("pharmacy.dispensed.patient")}</dt>
            <dd className="text-[var(--color-text)]">{sale.patientName}</dd>
          </div>
        )}
        <div className="flex justify-between gap-6">
          <dt className="text-[var(--color-text-muted)]">{t("pharmacy.dispensed.items")}</dt>
          <dd className="text-[var(--color-text)] tabular-nums">{sale.lines.length}</dd>
        </div>
        <div className="flex justify-between gap-6 font-[var(--fw-semibold)]">
          <dt>{t("pharmacy.totals.total")}</dt>
          <dd className="tabular-nums">{formatINR(sale.total)}</dd>
        </div>
      </dl>
      <Button variant="primary" onClick={onNext}>
        {t("pharmacy.dispensed.next")}
      </Button>
    </div>
  );
}
