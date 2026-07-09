import { CheckCircle2, Receipt, ShoppingCart, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Input } from "../../../components/ui/Input";
import { Label } from "../../../components/ui/Label";
import { RadioGroup } from "../../../components/ui/RadioGroup";
import { cn } from "../../../lib/cn";
import {
  formatINR,
  formatINRExact,
  isIndianMobile,
} from "../../../lib/format";
import { BatchExpiry } from "../BatchExpiry";
import { gstBreakupOf, gstRateOf } from "../stockStatus";
import {
  PAYMENT_MODES,
  PAYMENT_MODE_META,
  type InventoryItem,
  type SaleRecord,
} from "../types";
import { usePharmacyStore } from "../usePharmacyStore";
import { DrugSearchCombobox } from "./DrugSearchCombobox";

const DISCOUNT_PRESETS = [0, 5, 10] as const;

// Walk-in POS. Layout mirrors EMR fulfilment: items on the left, money on the
// right, so the operator's eyes never hunt for the total. The in-progress bill
// lives in the pharmacy store (survives tab switches — §8: never lose typed
// data). Search adds a line in one keystroke chain: type → ↓ → Enter.
export function CounterSale() {
  const { t } = useTranslation();
  const { inventory, getItem, counterDraft, setCounterDraft, recordCounterSale } =
    usePharmacyStore();
  const [lastSale, setLastSale] = useState<SaleRecord | null>(null);
  const [errors, setErrors] = useState<{ name?: string; mobile?: string }>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const mobileRef = useRef<HTMLInputElement>(null);

  const { lines, discountPct, paymentMode, customerName, customerMobile } = counterDraft;

  function addItem(item: InventoryItem) {
    setLastSale(null);
    setCounterDraft((d) => {
      const existing = d.lines.find((l) => l.itemId === item.id);
      const nextLines = existing
        ? d.lines.map((l) =>
            l.itemId === item.id
              ? { ...l, qty: Math.min(l.qty + 1, item.stockQty) }
              : l,
          )
        : [...d.lines, { itemId: item.id, qty: 1 }];
      return { ...d, lines: nextLines };
    });
  }

  function setQty(itemId: string, raw: string) {
    const value = Number.parseInt(raw, 10);
    const stock = getItem(itemId)?.stockQty ?? 0;
    setCounterDraft((d) => ({
      ...d,
      lines: d.lines.map((l) =>
        l.itemId === itemId
          ? { ...l, qty: Number.isNaN(value) ? 1 : Math.min(Math.max(value, 1), stock) }
          : l,
      ),
    }));
  }

  function remove(itemId: string) {
    setCounterDraft((d) => ({ ...d, lines: d.lines.filter((l) => l.itemId !== itemId) }));
  }

  const rows = lines.map((l) => {
    const inv = getItem(l.itemId);
    return { line: l, inv, amount: l.qty * (inv?.unitPrice ?? 0) };
  });

  const breakup = gstBreakupOf(
    rows.map((r) => ({
      qty: r.line.qty,
      unitPrice: r.inv?.unitPrice ?? 0,
      gstRate: r.inv?.gstRate,
    })),
    discountPct,
  );

  // Validation on submit; errors clear as the operator fixes the field (§8).
  function checkout() {
    const next: typeof errors = {};
    const isCredit = paymentMode === "CREDIT";
    if (isCredit && !customerName.trim()) next.name = t("pharmacy.customer.errName");
    const mobileNeeded = isCredit || customerMobile.trim().length > 0;
    if (mobileNeeded && !isIndianMobile(customerMobile)) {
      next.mobile = t("pharmacy.customer.errMobile");
    }
    setErrors(next);
    if (next.name) {
      nameRef.current?.focus();
      return;
    }
    if (next.mobile) {
      mobileRef.current?.focus();
      return;
    }
    const sale = recordCounterSale(counterDraft);
    setLastSale(sale);
  }

  const inCart = lines.map((l) => l.itemId);

  return (
    <div className="grid grid-cols-12 gap-4 items-start">
      {/* Left: search + cart */}
      <section className="col-span-12 lg:col-span-7 xl:col-span-8 flex flex-col gap-3">
        <DrugSearchCombobox
          items={inventory}
          excludeIds={inCart}
          onSelect={addItem}
          placeholder={t("pharmacy.counter.searchPlaceholder")}
          autoFocus
        />

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
              <thead>
                <tr className="bg-[var(--color-surface-2)] text-left">
                  <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
                    {t("pharmacy.cart.drug")}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                    {t("pharmacy.cart.unitPrice")}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                    {t("pharmacy.cart.qty")}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                    {t("pharmacy.cart.lineTotal")}
                  </th>
                  <th scope="col" className="px-2 py-2">
                    <span className="sr-only">{t("pharmacy.cart.remove")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState
                        icon={<ShoppingCart className="w-8 h-8" />}
                        title={t("pharmacy.counter.emptyCart")}
                        description={t("pharmacy.counter.emptyCartHint")}
                      />
                    </td>
                  </tr>
                ) : (
                  rows.map(({ line, inv, amount }) => (
                    <tr key={line.itemId} className="border-t border-[var(--color-border)] align-top">
                      {/* Drug identity is clinical — wrap, never truncate (§6).
                          Batch + expiry are always visible on billed lines. */}
                      <td className="px-3 py-2.5">
                        <div className="font-[var(--fw-medium)] text-[var(--color-text)] whitespace-normal">
                          {inv?.genericName}
                        </div>
                        <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                          {inv?.brandName}
                          {inv?.manufacturer && ` · ${inv.manufacturer}`}
                        </div>
                        {inv && <BatchExpiry batchNo={inv.batchNo} expiryDate={inv.expiryDate} />}
                        {inv && (
                          <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                            {inv.hsnCode && `${t("pharmacy.field.hsn")} ${inv.hsnCode} · `}
                            {t("pharmacy.field.gstPct", { pct: Math.round(gstRateOf(inv) * 100) })}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                        {formatINRExact(inv?.unitPrice ?? 0)}/{inv?.unit}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={inv?.stockQty ?? 1}
                          value={line.qty}
                          aria-label={t("pharmacy.cart.qtyAria", { name: inv?.genericName ?? "" })}
                          className="w-20 text-right ml-auto"
                          onChange={(e) => setQty(line.itemId, e.target.value)}
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                        {formatINRExact(amount)}
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={t("pharmacy.cart.removeAria", { name: inv?.genericName ?? "" })}
                          onClick={() => remove(line.itemId)}
                        >
                          <Trash2 className="w-[var(--icon)] h-[var(--icon)]" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Right: the bill — customer, payment, discount, GST breakup, total */}
      <aside className="col-span-12 lg:col-span-5 xl:col-span-4">
        <Card className="p-4 flex flex-col gap-[var(--space-field)]">
          {lastSale ? (
            <SaleSuccess sale={lastSale} onNew={() => setLastSale(null)} />
          ) : (
            <>
              <h2 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text-secondary)] uppercase tracking-wide">
                {t("pharmacy.billing.title")}
              </h2>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cust-name" required={paymentMode === "CREDIT"}>
                  {t("pharmacy.customer.name")}
                </Label>
                <Input
                  id="cust-name"
                  ref={nameRef}
                  value={customerName}
                  aria-invalid={!!errors.name}
                  autoComplete="off"
                  onChange={(e) => {
                    setCounterDraft((d) => ({ ...d, customerName: e.target.value }));
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                />
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cust-mobile" required={paymentMode === "CREDIT"}>
                  {t("pharmacy.customer.mobile")}
                </Label>
                <Input
                  id="cust-mobile"
                  ref={mobileRef}
                  type="tel"
                  inputMode="numeric"
                  placeholder="98765 43210"
                  value={customerMobile}
                  aria-invalid={!!errors.mobile}
                  aria-describedby="cust-mobile-hint"
                  autoComplete="off"
                  onChange={(e) => {
                    setCounterDraft((d) => ({ ...d, customerMobile: e.target.value }));
                    if (errors.mobile) setErrors((p) => ({ ...p, mobile: undefined }));
                  }}
                />
                {errors.mobile && <FieldError>{errors.mobile}</FieldError>}
                <p
                  id="cust-mobile-hint"
                  className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]"
                >
                  {t("pharmacy.customer.hint")}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>{t("pharmacy.payment.label")}</Label>
                <RadioGroup
                  name="counter-payment"
                  value={paymentMode}
                  onChange={(mode) => setCounterDraft((d) => ({ ...d, paymentMode: mode }))}
                  options={PAYMENT_MODES.map((m) => ({
                    value: m,
                    label: t(PAYMENT_MODE_META[m].labelKey),
                  }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bill-discount">{t("pharmacy.billing.discount")}</Label>
                <div className="flex items-center gap-2 flex-wrap">
                  {DISCOUNT_PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={discountPct === p}
                      onClick={() => setCounterDraft((d) => ({ ...d, discountPct: p }))}
                      className={cn(
                        "px-3 min-h-[var(--tap-min)] rounded-[var(--radius-md)] border text-[length:var(--font-size-sm)] tabular-nums",
                        "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                        "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                        discountPct === p
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-[var(--fw-medium)]"
                          : "border-[var(--color-border-strong)] text-[var(--color-text)] hover:bg-[var(--color-surface-2)]",
                      )}
                    >
                      {p}%
                    </button>
                  ))}
                  <Input
                    id="bill-discount"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={100}
                    value={discountPct}
                    aria-label={t("pharmacy.billing.discountAria")}
                    className="w-20 text-right"
                    trailingSlot={
                      <span className="pr-2 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">%</span>
                    }
                    onChange={(e) => {
                      const v = Number.parseInt(e.target.value, 10);
                      setCounterDraft((d) => ({
                        ...d,
                        discountPct: Number.isNaN(v) ? 0 : Math.min(Math.max(v, 0), 100),
                      }));
                    }}
                  />
                </div>
              </div>

              <dl className="flex flex-col gap-1 text-[length:var(--font-size-sm)] border-t border-[var(--color-border)] pt-3">
                <TotalRow label={t("pharmacy.totals.subtotal")} value={formatINRExact(breakup.subtotal)} />
                {breakup.discount > 0 && (
                  <>
                    <TotalRow
                      label={t("pharmacy.totals.discount", { pct: discountPct })}
                      value={`−${formatINRExact(breakup.discount)}`}
                    />
                    <TotalRow label={t("pharmacy.totals.taxable")} value={formatINRExact(breakup.taxable)} />
                  </>
                )}
                <TotalRow label={t("pharmacy.totals.cgst")} value={formatINRExact(breakup.gstAmount / 2)} />
                <TotalRow label={t("pharmacy.totals.sgst")} value={formatINRExact(breakup.gstAmount / 2)} />
                {breakup.slabs.length > 0 && (
                  <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                    {breakup.slabs
                      .map((s) =>
                        t("pharmacy.totals.slabDetail", {
                          pct: Math.round(s.rate * 100),
                          amount: formatINRExact(s.tax),
                        }),
                      )
                      .join(" · ")}
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-[var(--color-border)] pt-1 font-[var(--fw-semibold)] text-[var(--color-text)]">
                  <dt>{t("pharmacy.totals.total")}</dt>
                  <dd className="tabular-nums text-lg">{formatINR(breakup.grandTotal)}</dd>
                </div>
              </dl>

              <Button
                variant="primary"
                fullWidth
                disabled={rows.length === 0}
                leadingIcon={<Receipt className="w-[var(--icon)] h-[var(--icon)]" />}
                className="min-h-[calc(var(--control-h)+10px)]"
                onClick={checkout}
              >
                {t("pharmacy.counter.billAndPrint", { amount: formatINR(breakup.grandTotal) })}
              </Button>
            </>
          )}
        </Card>
      </aside>
    </div>
  );
}

function SaleSuccess({ sale, onNew }: { sale: SaleRecord; onNew: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="status" className="flex flex-col items-center gap-4 text-center py-6">
      <div className="w-14 h-14 rounded-[var(--radius-full)] bg-[var(--color-success-subtle)] flex items-center justify-center">
        <CheckCircle2 className="w-8 h-8 text-[var(--color-success)]" />
      </div>
      <div>
        <h3 className="text-lg font-[var(--fw-semibold)] text-[var(--color-text)]">
          {t("pharmacy.counter.saleDoneTitle")}
        </h3>
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] mt-1 tabular-nums">
          {t("pharmacy.dispensed.invoice", { no: sale.invoiceNo })}
        </p>
      </div>
      <dl className="text-[length:var(--font-size-sm)] flex flex-col gap-1 min-w-[220px]">
        {sale.customerName && (
          <div className="flex justify-between gap-6">
            <dt className="text-[var(--color-text-muted)]">{t("pharmacy.customer.title")}</dt>
            <dd className="text-[var(--color-text)]">{sale.customerName}</dd>
          </div>
        )}
        {sale.paymentMode && (
          <div className="flex justify-between gap-6">
            <dt className="text-[var(--color-text-muted)]">{t("pharmacy.payment.label")}</dt>
            <dd className="text-[var(--color-text)]">
              {t(PAYMENT_MODE_META[sale.paymentMode].labelKey)}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-6 font-[var(--fw-semibold)]">
          <dt>{t("pharmacy.totals.total")}</dt>
          <dd className="tabular-nums">{formatINR(sale.total)}</dd>
        </div>
      </dl>
      <Button variant="primary" onClick={onNew}>
        {t("pharmacy.counter.newSale")}
      </Button>
    </div>
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between text-[var(--color-text-secondary)]">
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]">
      {children}
    </p>
  );
}
