import { CheckCircle2, Search, Undo2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { cn } from "../../../lib/cn";
import {
  formatINR,
  formatINRExact,
  formatIsoDateTime,
  normalizeMobile,
} from "../../../lib/format";
import { BatchExpiry } from "../BatchExpiry";
import { refundValue } from "../stockStatus";
import { PAYMENT_MODE_META, type SaleRecord } from "../types";
import { usePharmacyStore } from "../usePharmacyStore";

type ReturnRow = { checked: boolean; qty: number };

const MAX_MATCHES = 8;

function buildRows(sale: SaleRecord | null): Record<string, ReturnRow> {
  if (!sale) return {};
  const init: Record<string, ReturnRow> = {};
  for (const l of sale.lines) init[l.itemId] = { checked: false, qty: l.qty - l.returnedQty };
  return init;
}

/** Everything a person at the counter might quote back: invoice no, their own
 *  name (walk-in or patient), MRN, or mobile number. */
function saleHaystack(s: SaleRecord): string {
  return [
    s.invoiceNo,
    s.customerName ?? "",
    s.patientName ?? "",
    s.mrn ?? "",
    s.customerMobile ?? "",
  ]
    .join(" ")
    .toLowerCase();
}

// Returns desk. Most people do NOT bring the invoice number — they bring their
// name or phone. Search accepts all of them, lists matching bills, then the
// operator ticks lines and sees the exact GST-inclusive refund before confirming.
export function Returns() {
  const { t } = useTranslation();
  const { sales, processReturn } = usePharmacyStore();

  const [query, setQuery] = useState("");
  const [matchIds, setMatchIds] = useState<string[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rows, setRows] = useState<Record<string, ReturnRow>>({});
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  const matches = matchIds
    ? matchIds
        .map((id) => sales.find((s) => s.id === id))
        .filter((s): s is SaleRecord => s !== undefined)
    : null;
  const sale = sales.find((s) => s.id === selectedId) ?? null;

  function select(match: SaleRecord | null) {
    setSelectedId(match?.id ?? null);
    setRows(buildRows(match));
    setDoneMessage(null);
  }

  function find(value: string) {
    const q = value.trim().toLowerCase();
    const digits = normalizeMobile(value);
    if (!q) return;
    const found = sales
      .filter((s) => {
        if (saleHaystack(s).includes(q)) return true;
        // "98200 11223" and "+91 9820011223" should both hit the same bill.
        return digits.length >= 6 && (s.customerMobile ?? "").includes(digits);
      })
      .slice(0, MAX_MATCHES);
    setMatchIds(found.map((s) => s.id));
    select(found.length === 1 ? found[0] : null);
  }

  const refundTotal = sale
    ? sale.lines.reduce((sum, l) => {
        const row = rows[l.itemId];
        if (!row?.checked) return sum;
        const qty = Math.min(row.qty, l.qty - l.returnedQty);
        return sum + refundValue(l, Math.max(0, qty), sale.discountPct ?? 0);
      }, 0)
    : 0;

  function processSelected() {
    if (!sale) return;
    const returns = sale.lines
      .filter((l) => rows[l.itemId]?.checked && rows[l.itemId]?.qty > 0)
      .map((l) => ({ itemId: l.itemId, qty: Math.min(rows[l.itemId].qty, l.qty - l.returnedQty) }))
      .filter((r) => r.qty > 0);
    if (returns.length === 0) return;
    const refund = Math.round(refundTotal);
    processReturn(sale.id, returns);
    const units = returns.reduce((s, r) => s + r.qty, 0);
    setDoneMessage(t("pharmacy.returns.done", { count: units, amount: formatINR(refund) }));
    // Recompute remaining returnable quantities after this return.
    const nextRows: Record<string, ReturnRow> = {};
    for (const l of sale.lines) {
      const justReturned = returns.find((r) => r.itemId === l.itemId)?.qty ?? 0;
      nextRows[l.itemId] = {
        checked: false,
        qty: Math.max(1, l.qty - l.returnedQty - justReturned),
      };
    }
    setRows(nextRows);
  }

  const anySelected =
    sale?.lines.some((l) => rows[l.itemId]?.checked && rows[l.itemId]?.qty > 0) ?? false;

  return (
    <div className="flex flex-col gap-4 max-w-[960px]">
      <form
        className="flex flex-col gap-1.5 max-w-[480px]"
        onSubmit={(e) => {
          e.preventDefault();
          find(query);
        }}
      >
        <label htmlFor="return-search" className="block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]">
          {t("pharmacy.returns.searchLabel")}
        </label>
        <div className="flex gap-2">
          <Input
            id="return-search"
            value={query}
            placeholder={t("pharmacy.returns.searchPlaceholder")}
            leadingIcon={<Search className="w-[var(--icon)] h-[var(--icon)]" />}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit" variant="secondary">
            {t("pharmacy.returns.find")}
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 mt-1">
          <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
            {t("pharmacy.returns.recent")}
          </span>
          {sales.slice(0, 4).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setQuery(s.invoiceNo);
                find(s.invoiceNo);
              }}
              className="text-[length:var(--font-size-xs)] tabular-nums rounded-[var(--radius-full)] border border-[var(--color-border)] px-2 py-0.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
            >
              {s.invoiceNo}
            </button>
          ))}
        </div>
      </form>

      {matches && matches.length === 0 && (
        <Card className="p-4 text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          {t("pharmacy.returns.notFound", { query })}
        </Card>
      )}

      {matches && matches.length > 1 && (
        <div className="flex flex-col gap-2">
          <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
            {t("pharmacy.returns.results", { count: matches.length })}
          </span>
          <ul className="flex flex-col gap-1.5">
            {matches.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  aria-current={m.id === selectedId || undefined}
                  onClick={() => select(m)}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 rounded-[var(--radius-md)] border px-3 py-2 text-left",
                    "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                    "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                    m.id === selectedId
                      ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-2)]",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)] tabular-nums">
                      {m.invoiceNo}
                    </span>
                    <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                      {formatIsoDateTime(m.date)}
                      {(m.customerName ?? m.patientName) && ` · ${m.customerName ?? m.patientName}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text)]">
                    {formatINR(m.total)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sale && (
        <Card className="p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] pb-3">
            <div>
              <div className="font-[var(--fw-semibold)] text-[var(--color-text)] tabular-nums">
                {sale.invoiceNo}
              </div>
              <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                {formatIsoDateTime(sale.date)}
                {(sale.customerName ?? sale.patientName) &&
                  ` · ${sale.customerName ?? sale.patientName}`}
                {sale.mrn && ` · ${sale.mrn}`}
                {sale.paymentMode && ` · ${t(PAYMENT_MODE_META[sale.paymentMode].labelKey)}`}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                {t("pharmacy.totals.total")}
              </div>
              <div className="font-[var(--fw-semibold)] tabular-nums text-[var(--color-text)]">
                {formatINR(sale.total)}
              </div>
            </div>
          </div>

          {doneMessage && (
            <div role="status" className="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-success-subtle)] px-3 py-2">
              <CheckCircle2 className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-success)] shrink-0" />
              <p className="text-[length:var(--font-size-sm)] text-[var(--color-text)]">
                {doneMessage}
              </p>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
              <thead>
                <tr className="bg-[var(--color-surface-2)] text-left">
                  <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
                    {t("pharmacy.returns.return")}
                  </th>
                  <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
                    {t("pharmacy.cart.drug")}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                    {t("pharmacy.returns.dispensed")}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                    {t("pharmacy.returns.alreadyReturned")}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                    {t("pharmacy.returns.returnQty")}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                    {t("pharmacy.returns.refund")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sale.lines.map((l) => {
                  const remaining = l.qty - l.returnedQty;
                  const row = rows[l.itemId] ?? { checked: false, qty: remaining };
                  const fullyReturned = remaining <= 0;
                  const rowQty = Math.min(row.qty, remaining);
                  const rowRefund = row.checked
                    ? refundValue(l, Math.max(0, rowQty), sale.discountPct ?? 0)
                    : 0;
                  return (
                    <tr key={l.itemId} className="border-t border-[var(--color-border)] align-top">
                      <td className="px-3 py-2.5">
                        <Checkbox
                          checked={row.checked}
                          disabled={fullyReturned}
                          aria-label={t("pharmacy.returns.selectAria", { name: l.name })}
                          onChange={(e) =>
                            setRows((prev) => ({
                              ...prev,
                              [l.itemId]: { ...row, checked: e.target.checked },
                            }))
                          }
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-[var(--fw-medium)] text-[var(--color-text)] whitespace-normal">
                          {l.name}
                        </div>
                        {l.batchNo && l.expiryDate && (
                          <BatchExpiry batchNo={l.batchNo} expiryDate={l.expiryDate} />
                        )}
                        {fullyReturned && (
                          <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                            {t("pharmacy.returns.fullyReturned")}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                        {l.qty} {l.unit}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                        {l.returnedQty}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={remaining}
                          value={row.qty}
                          disabled={!row.checked || fullyReturned}
                          aria-label={t("pharmacy.returns.qtyAria", { name: l.name })}
                          className="w-20 text-right ml-auto"
                          onChange={(e) => {
                            const v = Number.parseInt(e.target.value, 10);
                            setRows((prev) => ({
                              ...prev,
                              [l.itemId]: {
                                ...row,
                                qty: Number.isNaN(v) ? 1 : Math.min(Math.max(v, 1), remaining),
                              },
                            }));
                          }}
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                        {row.checked ? formatINRExact(rowRefund) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <Button
              variant="primary"
              disabled={!anySelected}
              leadingIcon={<Undo2 className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={processSelected}
            >
              {t("pharmacy.returns.processRefund", { amount: formatINR(Math.round(refundTotal)) })}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
