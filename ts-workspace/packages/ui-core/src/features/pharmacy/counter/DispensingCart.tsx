import { ArrowLeftRight, CheckCircle2, Receipt } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Dialog } from "../../../components/ui/Dialog";
import { Input } from "../../../components/ui/Input";
import { StatusPill } from "../../../components/ui/StatusPill";
import { formatINR, formatINRExact } from "../../../lib/format";
import { BatchExpiry } from "../BatchExpiry";
import { gstBreakupOf, gstRateOf } from "../stockStatus";
import {
  PRESCRIPTION_STATUS_META,
  type InventoryItem,
  type Prescription,
  type PrescriptionItem,
  type SaleRecord,
} from "../types";
import { usePharmacyStore } from "../usePharmacyStore";
import { SubstitutionDialog } from "./SubstitutionDialog";

type CartLine = {
  drugId: string;
  name: string;
  unit: string;
  prescribedQty: number;
  alreadyDispensed: number;
  dispensedQty: number;
  isSubstituted: boolean;
  substitutedFrom?: string;
};

function buildLines(rx: Prescription, getItem: (id: string) => InventoryItem | undefined): CartLine[] {
  return rx.items.map((it) => {
    const stock = getItem(it.drugId)?.stockQty ?? 0;
    // Pre-fill the giveable quantity to save keystrokes on the frequent task (§0.3).
    const target = Math.min(it.prescribedQty, it.dispensedQty + stock);
    return {
      drugId: it.drugId,
      name: it.name,
      unit: it.unit,
      prescribedQty: it.prescribedQty,
      alreadyDispensed: it.dispensedQty,
      dispensedQty: Math.max(it.dispensedQty, target),
      isSubstituted: it.isSubstituted,
      substitutedFrom: it.substitutedFrom,
    };
  });
}

type DispensingCartProps = {
  prescription: Prescription;
  onDispensed: (sale: SaleRecord) => void;
};

export function DispensingCart({ prescription, onDispensed }: DispensingCartProps) {
  const { t } = useTranslation();
  const { inventory, getItem, dispensePrescription } = usePharmacyStore();

  // The parent remounts this component per prescription (via `key`), so the
  // initialiser runs fresh for each patient — no reset effect needed.
  const [lines, setLines] = useState<CartLine[]>(() => buildLines(prescription, getItem));
  const [subIndex, setSubIndex] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  function setQty(index: number, raw: string) {
    const value = Number.parseInt(raw, 10);
    setLines((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l;
        const max = l.prescribedQty;
        const next = Number.isNaN(value) ? 0 : Math.min(Math.max(value, 0), max);
        return { ...l, dispensedQty: Math.max(l.alreadyDispensed, next) };
      }),
    );
  }

  function applySubstitution(index: number, replacement: InventoryItem) {
    setLines((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l;
        const giveable = Math.min(l.prescribedQty, replacement.stockQty);
        return {
          ...l,
          drugId: replacement.id,
          name: `${replacement.genericName} (${replacement.brandName})`,
          unit: replacement.unit,
          isSubstituted: true,
          substitutedFrom: l.substitutedFrom ?? l.name,
          alreadyDispensed: 0,
          dispensedQty: giveable,
        };
      }),
    );
  }

  const billable = lines
    .map((l) => {
      const inv = getItem(l.drugId);
      const delta = Math.max(0, l.dispensedQty - l.alreadyDispensed);
      return { line: l, inv, delta, unitPrice: inv?.unitPrice ?? 0 };
    })
    .filter((r) => r.delta > 0);

  // Slab-aware GST: each line taxes at its own rate (insulin 5%, most tabs 12%).
  const breakup = gstBreakupOf(
    billable.map((r) => ({ qty: r.delta, unitPrice: r.unitPrice, gstRate: r.inv?.gstRate })),
  );
  const total = breakup.grandTotal;
  const nothingToDispense = billable.length === 0;

  function confirmDispense() {
    const updated: PrescriptionItem[] = lines.map((l) => ({
      drugId: l.drugId,
      name: l.name,
      unit: l.unit,
      prescribedQty: l.prescribedQty,
      dispensedQty: l.dispensedQty,
      isSubstituted: l.isSubstituted,
      substitutedFrom: l.substitutedFrom,
    }));
    const sale = dispensePrescription(prescription.id, updated);
    setConfirmOpen(false);
    onDispensed(sale);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Patient identity header — answers "who am I dispensing for?" (§6). */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--color-border)]">
        <div className="min-w-0">
          <div className="font-[var(--fw-semibold)] text-[var(--color-text)]">
            {prescription.patientName}
          </div>
          <div className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
            {prescription.mrn} · {prescription.doctorName}
          </div>
          {prescription.ward && (
            <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
              {prescription.ward}
            </div>
          )}
        </div>
        <StatusPill
          kind={PRESCRIPTION_STATUS_META[prescription.status].kind}
          label={t(PRESCRIPTION_STATUS_META[prescription.status].labelKey)}
        />
      </div>

      <div className="flex-1 overflow-x-auto mt-3">
        <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
          <thead>
            <tr className="bg-[var(--color-surface-2)] text-left">
              <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
                {t("pharmacy.cart.drug")}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                {t("pharmacy.cart.prescribed")}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                {t("pharmacy.cart.stock")}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                {t("pharmacy.cart.dispense")}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                {t("pharmacy.cart.lineTotal")}
              </th>
              <th scope="col" className="px-2 py-2">
                <span className="sr-only">{t("pharmacy.cart.substitute")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, index) => {
              const inv = getItem(l.drugId);
              const stock = inv?.stockQty ?? 0;
              const delta = Math.max(0, l.dispensedQty - l.alreadyDispensed);
              const short = delta > stock;
              const lineAmt = delta * (inv?.unitPrice ?? 0);
              return (
                <tr key={index} className="border-t border-[var(--color-border)] align-top">
                  {/* Drug name is clinical — wrap, never truncate (§6). Batch +
                      expiry of the batch being handed over stay visible. */}
                  <td className="px-3 py-2.5">
                    <div className="font-[var(--fw-medium)] text-[var(--color-text)] whitespace-normal">
                      {l.name}
                    </div>
                    {inv && (
                      <div className="flex flex-col">
                        <BatchExpiry batchNo={inv.batchNo} expiryDate={inv.expiryDate} />
                        <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                          {inv.hsnCode && `${t("pharmacy.field.hsn")} ${inv.hsnCode} · `}
                          {t("pharmacy.field.gstPct", { pct: Math.round(gstRateOf(inv) * 100) })}
                        </span>
                      </div>
                    )}
                    {l.isSubstituted && l.substitutedFrom && (
                      <div className="mt-0.5 inline-flex items-center gap-1 text-[length:var(--font-size-xs)] text-[var(--color-caution)]">
                        <ArrowLeftRight className="w-3 h-3" />
                        {t("pharmacy.cart.substitutedFrom", { name: l.substitutedFrom })}
                      </div>
                    )}
                    {l.alreadyDispensed > 0 && (
                      <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                        {t("pharmacy.cart.alreadyDispensed", {
                          qty: l.alreadyDispensed,
                          unit: l.unit,
                        })}
                      </div>
                    )}
                    {short && (
                      <div className="text-[length:var(--font-size-xs)] text-[var(--color-danger)] tabular-nums">
                        {t("pharmacy.cart.shortStock", { qty: stock, unit: l.unit })}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                    {l.prescribedQty} {l.unit}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                    {stock}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={l.alreadyDispensed}
                      max={l.prescribedQty}
                      value={l.dispensedQty}
                      aria-invalid={short || undefined}
                      aria-label={t("pharmacy.cart.dispenseAria", { name: l.name })}
                      className="w-20 text-right ml-auto"
                      onChange={(e) => setQty(index, e.target.value)}
                    />
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                    {formatINRExact(lineAmt)}
                  </td>
                  <td className="px-2 py-2.5 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("pharmacy.cart.substituteAria", { name: l.name })}
                      title={t("pharmacy.cart.substitute")}
                      onClick={() => setSubIndex(index)}
                    >
                      <ArrowLeftRight className="w-[var(--icon)] h-[var(--icon)]" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Totals + the big dispense action. */}
      <div className="border-t border-[var(--color-border)] pt-3 mt-1 flex flex-col gap-3">
        <dl className="flex flex-col gap-1 text-[length:var(--font-size-sm)] self-end w-full max-w-[280px]">
          <Row label={t("pharmacy.totals.subtotal")} value={formatINRExact(breakup.subtotal)} />
          <Row label={t("pharmacy.totals.cgst")} value={formatINRExact(breakup.gstAmount / 2)} />
          <Row label={t("pharmacy.totals.sgst")} value={formatINRExact(breakup.gstAmount / 2)} />
          <Row label={t("pharmacy.totals.total")} value={formatINR(total)} emphasis />
        </dl>
        <Button
          variant="primary"
          fullWidth
          disabled={nothingToDispense}
          leadingIcon={<Receipt className="w-[var(--icon)] h-[var(--icon)]" />}
          className="min-h-[calc(var(--control-h)+10px)] text-[length:var(--font-size-body)]"
          onClick={() => setConfirmOpen(true)}
        >
          {t("pharmacy.cart.dispenseAndBill", { amount: formatINR(total) })}
        </Button>
      </div>

      <SubstitutionDialog
        open={subIndex !== null}
        onOpenChange={(open) => !open && setSubIndex(null)}
        item={
          subIndex !== null
            ? {
                drugId: lines[subIndex].drugId,
                name: lines[subIndex].name,
                unit: lines[subIndex].unit,
                prescribedQty: lines[subIndex].prescribedQty,
                dispensedQty: lines[subIndex].alreadyDispensed,
                isSubstituted: lines[subIndex].isSubstituted,
                substitutedFrom: lines[subIndex].substitutedFrom,
              }
            : null
        }
        inventory={inventory}
        onSubstitute={(replacement) => {
          if (subIndex !== null) applySubstitution(subIndex, replacement);
        }}
      />

      {/* Patient verification before the clinical write — name + UHID (§6). */}
      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        size="md"
        title={t("pharmacy.confirm.title")}
        description={t("pharmacy.confirm.subtitle")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="primary"
              leadingIcon={<CheckCircle2 className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={confirmDispense}
            >
              {t("pharmacy.confirm.confirm")}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="rounded-[var(--radius-md)] bg-[var(--color-primary-subtle)] px-3 py-2">
            <div className="font-[var(--fw-semibold)] text-[var(--color-text)]">
              {prescription.patientName}
            </div>
            <div className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
              {prescription.mrn}
            </div>
          </div>
          <ul className="flex flex-col gap-1 text-[length:var(--font-size-sm)]">
            {billable.map((r, i) => (
              <li key={i} className="flex items-baseline justify-between gap-3">
                <span className="text-[var(--color-text)]">
                  {r.line.name}
                  {r.line.isSubstituted && (
                    <span className="ml-1 text-[var(--color-caution)]">
                      ({t("pharmacy.confirm.substituted")})
                    </span>
                  )}
                </span>
                <span className="tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                  {r.delta} {r.line.unit}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between border-t border-[var(--color-border)] pt-2 font-[var(--fw-semibold)]">
            <span>{t("pharmacy.totals.total")}</span>
            <span className="tabular-nums">{formatINR(total)}</span>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function Row({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div
      className={
        emphasis
          ? "flex items-baseline justify-between border-t border-[var(--color-border)] pt-1 font-[var(--fw-semibold)] text-[var(--color-text)]"
          : "flex items-baseline justify-between text-[var(--color-text-secondary)]"
      }
    >
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
