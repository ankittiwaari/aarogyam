// Pure selectors for the Reports tab. They derive everything from the sale and
// inventory records — no report state of their own — so the numbers always agree
// with the registers they summarise.

import {
  daysUntil,
  gstBreakupOf,
  isExpired,
  refundValue,
  NEAR_EXPIRY_DAYS,
} from "../stockStatus";
import { productKeyOf, type InventoryItem, type SaleRecord } from "../types";

export type ReportRange = "today" | "7d" | "30d";

export const REPORT_RANGES: readonly ReportRange[] = ["today", "7d", "30d"];

export function rangeStart(range: ReportRange, now: Date = new Date()): Date {
  if (range === "today") return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = range === "7d" ? 7 : 30;
  return new Date(now.getTime() - days * 86_400_000);
}

export function salesInRange(
  sales: SaleRecord[],
  range: ReportRange,
  now: Date = new Date(),
): SaleRecord[] {
  const start = rangeStart(range, now).getTime();
  return sales.filter((s) => new Date(s.date).getTime() >= start);
}

// ---- Headline KPIs ----

export type SalesKpis = {
  /** ₹ billed (as charged, incl. GST). */
  total: number;
  bills: number;
  avgBill: number;
  /** ₹ GST charged across the bills. */
  gst: number;
  /** ₹ refunded on returned lines of these bills (GST-inclusive). */
  returnsValue: number;
};

export function salesKpisOf(sales: SaleRecord[]): SalesKpis {
  let total = 0;
  let gst = 0;
  let returnsValue = 0;
  for (const sale of sales) {
    total += sale.total;
    gst += sale.gstAmount ?? gstBreakupOf(sale.lines, sale.discountPct ?? 0).gstAmount;
    for (const line of sale.lines) {
      if (line.returnedQty > 0) {
        returnsValue += refundValue(line, line.returnedQty, sale.discountPct ?? 0);
      }
    }
  }
  const bills = sales.length;
  return { total, bills, avgBill: bills > 0 ? total / bills : 0, gst, returnsValue };
}

// ---- GST summary (slab-wise, for the GSTR filing) ----

export type GstSlabRow = {
  ratePct: number;
  taxable: number;
  cgst: number;
  sgst: number;
  tax: number;
};

export function gstSummaryOf(sales: SaleRecord[]): GstSlabRow[] {
  const byRate = new Map<number, { taxable: number; tax: number }>();
  for (const sale of sales) {
    const breakup = gstBreakupOf(sale.lines, sale.discountPct ?? 0);
    for (const slab of breakup.slabs) {
      const current = byRate.get(slab.rate) ?? { taxable: 0, tax: 0 };
      current.taxable += slab.taxable;
      current.tax += slab.tax;
      byRate.set(slab.rate, current);
    }
  }
  return [...byRate.entries()]
    .map(([rate, v]) => ({
      ratePct: Math.round(rate * 100),
      taxable: v.taxable,
      cgst: v.tax / 2,
      sgst: v.tax / 2,
      tax: v.tax,
    }))
    .sort((a, b) => a.ratePct - b.ratePct);
}

// ---- Movers ----

export type MoverRow = {
  key: string;
  genericName: string;
  brandName: string;
  unit: string;
  qty: number;
  /** ₹ billed for this product in the range (at the billed rate, pre-GST). */
  value: number;
};

export function topMoversOf(
  sales: SaleRecord[],
  inventory: InventoryItem[],
  limit = 5,
): MoverRow[] {
  const productByItemId = new Map(inventory.map((i) => [i.id, i]));
  const rows = new Map<string, MoverRow>();
  for (const sale of sales) {
    for (const line of sale.lines) {
      const inv = productByItemId.get(line.itemId);
      if (!inv) continue;
      const key = productKeyOf(inv);
      const row =
        rows.get(key) ??
        ({
          key,
          genericName: inv.genericName,
          brandName: inv.brandName,
          unit: inv.unit,
          qty: 0,
          value: 0,
        } satisfies MoverRow);
      row.qty += line.qty;
      row.value += line.qty * line.unitPrice;
      rows.set(key, row);
    }
  }
  return [...rows.values()].sort((a, b) => b.qty - a.qty).slice(0, limit);
}

export type SlowRow = {
  key: string;
  genericName: string;
  brandName: string;
  unit: string;
  stockQty: number;
  /** ₹ tied up on the shelf at selling rate. */
  value: number;
};

/** Products with sellable stock and zero sales in the range — money sitting still. */
export function slowMoversOf(
  sales: SaleRecord[],
  inventory: InventoryItem[],
  limit = 5,
): SlowRow[] {
  const soldKeys = new Set<string>();
  const productByItemId = new Map(inventory.map((i) => [i.id, productKeyOf(i)]));
  for (const sale of sales) {
    for (const line of sale.lines) {
      const key = productByItemId.get(line.itemId);
      if (key) soldKeys.add(key);
    }
  }
  const rows = new Map<string, SlowRow>();
  for (const inv of inventory) {
    if (isExpired(inv) || inv.stockQty <= 0) continue;
    const key = productKeyOf(inv);
    if (soldKeys.has(key)) continue;
    const row =
      rows.get(key) ??
      ({
        key,
        genericName: inv.genericName,
        brandName: inv.brandName,
        unit: inv.unit,
        stockQty: 0,
        value: 0,
      } satisfies SlowRow);
    row.stockQty += inv.stockQty;
    row.value += inv.stockQty * inv.unitPrice;
    rows.set(key, row);
  }
  return [...rows.values()].sort((a, b) => b.value - a.value).slice(0, limit);
}

// ---- Expiry risk ----

/** ₹ of stock (selling rate) in batches expiring within `NEAR_EXPIRY_DAYS`,
 *  including already-expired batches — the write-off exposure. */
export function expiryRiskValueOf(inventory: InventoryItem[], now: Date = new Date()): number {
  return inventory.reduce((sum, i) => {
    if (daysUntil(i.expiryDate, now) > NEAR_EXPIRY_DAYS) return sum;
    return sum + i.stockQty * i.unitPrice;
  }, 0);
}
