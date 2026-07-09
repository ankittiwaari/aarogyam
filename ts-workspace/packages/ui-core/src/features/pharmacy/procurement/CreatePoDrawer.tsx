import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Label } from "../../../components/ui/Label";
import { Select } from "../../../components/ui/Select";
import { Drawer } from "../../../components/ui/Drawer";
import { formatINRExact, formatIndianDate, parseIndianDate } from "../../../lib/format";
import { DrugSearchCombobox } from "../counter/DrugSearchCombobox";
import { productStockTotals } from "../stockStatus";
import { productKeyOf, type InventoryItem } from "../types";
import { usePharmacyStore } from "../usePharmacyStore";

type Line = { itemId: string; name: string; unit: string; unitPrice: number; orderedQty: number };

type CreatePoDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: (message: string) => void;
  /** Pre-fills order lines (e.g. "Reorder low stock" from inventory). Applied on
   *  mount — hosts remount the drawer (key seed) to pass a fresh set. */
  initialItemIds?: string[];
  initialVendorId?: string;
};

/** Order enough to reach twice the minimum, judged on the *product's* total
 *  shelf stock, not this one batch. */
function suggestedQty(inv: InventoryItem, productQty: number): number {
  return Math.max(inv.minStockLevel * 2 - productQty, inv.minStockLevel);
}

export function CreatePoDrawer({
  open,
  onOpenChange,
  onComplete,
  initialItemIds,
  initialVendorId,
}: CreatePoDrawerProps) {
  const { t } = useTranslation();
  const { inventory, vendors, createPurchaseOrder } = usePharmacyStore();

  const productTotals = productStockTotals(inventory);

  function toLine(inv: InventoryItem): Line {
    return {
      itemId: inv.id,
      name: inv.genericName,
      unit: inv.unit,
      unitPrice: inv.unitPrice,
      orderedQty: suggestedQty(inv, productTotals.get(productKeyOf(inv)) ?? inv.stockQty),
    };
  }

  function initialLines(): Line[] {
    if (!initialItemIds?.length) return [];
    const seen = new Set<string>();
    const out: Line[] = [];
    for (const id of initialItemIds) {
      const inv = inventory.find((i) => i.id === id);
      if (!inv || seen.has(productKeyOf(inv))) continue;
      seen.add(productKeyOf(inv));
      out.push(toLine(inv));
    }
    return out;
  }

  const [vendorId, setVendorId] = useState(initialVendorId ?? "");
  const [date, setDate] = useState(() => formatIndianDate(new Date()));
  const [lines, setLines] = useState<Line[]>(initialLines);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function reset() {
    setVendorId(initialVendorId ?? "");
    setDate(formatIndianDate(new Date()));
    setLines(initialLines());
    setErrors({});
  }

  function addLine(itemId: string) {
    const inv = inventory.find((i) => i.id === itemId);
    if (!inv || lines.some((l) => l.itemId === itemId)) return;
    setLines((prev) => [...prev, toLine(inv)]);
  }

  function setQty(itemId: string, raw: string) {
    const v = Number.parseInt(raw, 10);
    setLines((prev) =>
      prev.map((l) => (l.itemId === itemId ? { ...l, orderedQty: Number.isNaN(v) ? 0 : Math.max(0, v) } : l)),
    );
  }

  function removeLine(itemId: string) {
    setLines((prev) => prev.filter((l) => l.itemId !== itemId));
  }

  const total = lines.reduce((s, l) => s + l.orderedQty * l.unitPrice, 0);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!vendorId) next.vendor = t("pharmacy.po.errVendor");
    if (!parseIndianDate(date)) next.date = t("pharmacy.po.errDate");
    if (lines.length === 0) next.lines = t("pharmacy.po.errNoLines");
    else if (lines.some((l) => l.orderedQty < 1)) next.lines = t("pharmacy.po.errQty");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function save(submit: boolean) {
    if (!validate()) return;
    const parsed = parseIndianDate(date)!;
    const po = createPurchaseOrder(
      {
        vendorId,
        date: parsed.toISOString().slice(0, 10),
        items: lines.map((l) => ({ itemId: l.itemId, orderedQty: l.orderedQty })),
      },
      submit,
    );
    onComplete(
      submit
        ? t("pharmacy.po.createdSubmitted", { no: po.poNumber })
        : t("pharmacy.po.createdDraft", { no: po.poNumber }),
    );
    reset();
    onOpenChange(false);
  }

  const inCart = lines.map((l) => l.itemId);

  return (
    <Drawer
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
      size="xl"
      title={t("pharmacy.po.createTitle")}
      description={t("pharmacy.po.createSubtitle")}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button variant="secondary" onClick={() => save(false)}>
            {t("pharmacy.po.saveDraft")}
          </Button>
          <Button variant="primary" onClick={() => save(true)}>
            {t("pharmacy.po.submitForApproval")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-[var(--space-field)]">
        <p className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
          {t("common.required")}: <span className="text-[var(--color-danger)]">*</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-field)]">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="po-vendor" required>
              {t("pharmacy.po.vendor")}
            </Label>
            <Select
              id="po-vendor"
              value={vendorId}
              aria-invalid={!!errors.vendor}
              onChange={(e) => setVendorId(e.target.value)}
            >
              <option value="">{t("pharmacy.po.selectVendor")}</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({"★".repeat(v.reliabilityScore)})
                </option>
              ))}
            </Select>
            {errors.vendor && <FieldError>{errors.vendor}</FieldError>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="po-date" required>
              {t("pharmacy.po.date")}
            </Label>
            <Input
              id="po-date"
              value={date}
              placeholder="DD/MM/YYYY"
              aria-invalid={!!errors.date}
              onChange={(e) => setDate(e.target.value)}
            />
            {errors.date && <FieldError>{errors.date}</FieldError>}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>{t("pharmacy.po.addItems")}</Label>
          <DrugSearchCombobox
            items={inventory}
            excludeIds={inCart}
            onSelect={(i) => addLine(i.id)}
            purpose="order"
          />
          {errors.lines && <FieldError>{errors.lines}</FieldError>}
        </div>

        <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
          <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
            <thead>
              <tr className="bg-[var(--color-surface-2)] text-left">
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
                  {t("pharmacy.po.lineItem")}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.po.rate")}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.po.orderQty")}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.po.lineTotal")}
                </th>
                <th scope="col" className="px-2 py-2">
                  <span className="sr-only">{t("pharmacy.cart.remove")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lines.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-[var(--color-text-secondary)]">
                    {t("pharmacy.po.noLines")}
                  </td>
                </tr>
              ) : (
                lines.map((l) => {
                  const inv = inventory.find((i) => i.id === l.itemId);
                  const productQty = inv
                    ? (productTotals.get(productKeyOf(inv)) ?? inv.stockQty)
                    : undefined;
                  return (
                    <tr key={l.itemId} className="border-t border-[var(--color-border)]">
                      <td className="px-3 py-2.5">
                        <div className="font-[var(--fw-medium)] text-[var(--color-text)] whitespace-normal">
                          {l.name}
                        </div>
                        {inv && (
                          <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
                            {inv.brandName}
                            {inv.manufacturer && ` · ${inv.manufacturer}`}
                          </div>
                        )}
                        <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                          {inv && productQty !== undefined
                            ? t("pharmacy.po.stockContext", {
                                qty: productQty,
                                unit: l.unit,
                                min: inv.minStockLevel,
                              })
                            : t("pharmacy.po.perUnit", { unit: l.unit })}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                        {formatINRExact(l.unitPrice)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          value={l.orderedQty}
                          aria-label={t("pharmacy.po.orderQtyAria", { name: l.name })}
                          className="w-24 text-right ml-auto"
                          onChange={(e) => setQty(l.itemId, e.target.value)}
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                        {formatINRExact(l.orderedQty * l.unitPrice)}
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={t("pharmacy.cart.removeAria", { name: l.name })}
                          onClick={() => removeLine(l.itemId)}
                        >
                          <Trash2 className="w-[var(--icon)] h-[var(--icon)]" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {lines.length > 0 && (
              <tfoot>
                <tr className="border-t border-[var(--color-border-strong)] bg-[var(--color-surface-2)]">
                  <td colSpan={3} className="px-3 py-2.5 text-right font-[var(--fw-semibold)] text-[var(--color-text)]">
                    {t("pharmacy.po.total")}
                  </td>
                  <td className="px-3 py-2.5 text-right font-[var(--fw-semibold)] tabular-nums text-[var(--color-text)]">
                    {formatINRExact(total)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </Drawer>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]">
      {children}
    </p>
  );
}
