import { PackageCheck } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Drawer } from "../../../components/ui/Drawer";
import { formatIndianDate, parseIndianDate } from "../../../lib/format";
import type { GrnLine } from "../usePharmacyStore";
import { usePharmacyStore } from "../usePharmacyStore";
import type { PurchaseOrder } from "../types";

type LineState = { receivedQty: string; batchNo: string; expiry: string };

// Assume full receipt as the starting point, then let the operator correct
// quantities to catch short-shipments. The parent remounts this per PO (via
// `key`), so the initialiser runs fresh for each goods receipt — no effect.
function initLines(po: PurchaseOrder | null): Record<string, LineState> {
  if (!po) return {};
  const init: Record<string, LineState> = {};
  for (const it of po.items) {
    init[it.itemId] = { receivedQty: String(it.orderedQty), batchNo: "", expiry: "" };
  }
  return init;
}

type ReceiveGoodsDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  po: PurchaseOrder | null;
  onComplete: (message: string) => void;
};

export function ReceiveGoodsDrawer({ open, onOpenChange, po, onComplete }: ReceiveGoodsDrawerProps) {
  const { t } = useTranslation();
  const { postGrn } = usePharmacyStore();
  const [lines, setLines] = useState<Record<string, LineState>>(() => initLines(po));
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!po) return null;

  function update(itemId: string, patch: Partial<LineState>) {
    setLines((prev) => ({ ...prev, [itemId]: { ...prev[itemId], ...patch } }));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    let anyReceived = false;
    for (const it of po!.items) {
      const l = lines[it.itemId];
      if (!l) continue;
      const recv = Number.parseInt(l.receivedQty, 10);
      if (Number.isNaN(recv) || recv < 0) {
        next[`${it.itemId}-qty`] = t("pharmacy.grn.errQty");
        continue;
      }
      if (recv > 0) {
        anyReceived = true;
        if (!l.batchNo.trim()) next[`${it.itemId}-batch`] = t("pharmacy.grn.errBatch");
        if (!parseIndianDate(l.expiry)) next[`${it.itemId}-expiry`] = t("pharmacy.grn.errExpiry");
      }
    }
    if (!anyReceived) next.form = t("pharmacy.grn.errNothing");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function post() {
    if (!validate()) return;
    const grnLines: GrnLine[] = po!.items
      .map((it) => {
        const l = lines[it.itemId];
        const recv = Number.parseInt(l.receivedQty, 10);
        return {
          itemId: it.itemId,
          genericName: it.genericName,
          unit: it.unit,
          orderedQty: it.orderedQty,
          unitPrice: it.unitPrice,
          receivedQty: recv,
          batchNo: l.batchNo.trim(),
          expiryDate: parseIndianDate(l.expiry)!.toISOString().slice(0, 10),
        };
      })
      .filter((l) => l.receivedQty > 0);

    postGrn(po!.id, grnLines);
    const totalUnits = grnLines.reduce((s, l) => s + l.receivedQty, 0);
    onComplete(
      t("pharmacy.grn.posted", { no: po!.poNumber, lines: grnLines.length, units: totalUnits }),
    );
    onOpenChange(false);
  }

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title={t("pharmacy.grn.title", { no: po.poNumber })}
      description={t("pharmacy.grn.subtitle", { vendor: po.vendorName })}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="primary"
            leadingIcon={<PackageCheck className="w-[var(--icon)] h-[var(--icon)]" />}
            onClick={post}
          >
            {t("pharmacy.grn.post")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          {t("pharmacy.grn.instructions")}
        </p>
        {errors.form && (
          <p role="alert" className="text-[length:var(--font-size-sm)] text-[var(--color-danger)]">
            {errors.form}
          </p>
        )}

        <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
          <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
            <thead>
              <tr className="bg-[var(--color-surface-2)] text-left">
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)] min-w-[160px]">
                  {t("pharmacy.grn.item")}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.grn.ordered")}
                </th>
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.grn.received")} <Req />
                </th>
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.grn.batch")} <Req />
                </th>
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.grn.expiry")} <Req />
                </th>
              </tr>
            </thead>
            <tbody>
              {po.items.map((it) => {
                const l = lines[it.itemId] ?? { receivedQty: "", batchNo: "", expiry: "" };
                const recv = Number.parseInt(l.receivedQty, 10);
                const short = !Number.isNaN(recv) && recv < it.orderedQty;
                const over = !Number.isNaN(recv) && recv > it.orderedQty;
                return (
                  <tr key={it.itemId} className="border-t border-[var(--color-border)] align-top">
                    <td className="px-3 py-2.5">
                      <div className="font-[var(--fw-medium)] text-[var(--color-text)] whitespace-normal">
                        {it.name}
                      </div>
                      <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                        {t("pharmacy.po.perUnit", { unit: it.unit })}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                      {it.orderedQty} {it.unit}
                    </td>
                    <td className="px-3 py-2.5">
                      <Input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        value={l.receivedQty}
                        aria-invalid={!!errors[`${it.itemId}-qty`]}
                        aria-label={t("pharmacy.grn.receivedAria", { name: it.name })}
                        className="w-24 text-right"
                        onChange={(e) => update(it.itemId, { receivedQty: e.target.value })}
                      />
                      {short && (
                        <div className="text-[length:var(--font-size-xs)] text-[var(--color-caution)] mt-1">
                          {t("pharmacy.grn.shortShip", { qty: it.orderedQty - recv, unit: it.unit })}
                        </div>
                      )}
                      {over && (
                        <div className="text-[length:var(--font-size-xs)] text-[var(--color-caution)] mt-1">
                          {t("pharmacy.grn.overShip", { qty: recv - it.orderedQty, unit: it.unit })}
                        </div>
                      )}
                      {errors[`${it.itemId}-qty`] && <FieldError>{errors[`${it.itemId}-qty`]}</FieldError>}
                    </td>
                    <td className="px-3 py-2.5">
                      <Input
                        value={l.batchNo}
                        placeholder={t("pharmacy.grn.batchPlaceholder")}
                        aria-invalid={!!errors[`${it.itemId}-batch`]}
                        aria-label={t("pharmacy.grn.batchAria", { name: it.name })}
                        className="w-32"
                        onChange={(e) => update(it.itemId, { batchNo: e.target.value })}
                      />
                      {errors[`${it.itemId}-batch`] && <FieldError>{errors[`${it.itemId}-batch`]}</FieldError>}
                    </td>
                    <td className="px-3 py-2.5">
                      <Input
                        value={l.expiry}
                        placeholder="DD/MM/YYYY"
                        aria-invalid={!!errors[`${it.itemId}-expiry`]}
                        aria-label={t("pharmacy.grn.expiryAria", { name: it.name })}
                        className="w-32 tabular-nums"
                        onChange={(e) => update(it.itemId, { expiry: e.target.value })}
                      />
                      {errors[`${it.itemId}-expiry`] && <FieldError>{errors[`${it.itemId}-expiry`]}</FieldError>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
          {t("pharmacy.grn.dateHint", { today: formatIndianDate(new Date()) })}
        </p>
      </div>
    </Drawer>
  );
}

function Req() {
  return <span className="text-[var(--color-danger)]" aria-hidden>*</span>;
}

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-[length:var(--font-size-xs)] text-[var(--color-danger)] mt-1">
      {children}
    </p>
  );
}
