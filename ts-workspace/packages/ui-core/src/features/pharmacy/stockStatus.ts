// Derived stock/expiry state + small money helpers. Kept out of components so the
// "what counts as low / expiring" rule lives in one place (mirrors the pattern of
// `discharge/dischargeDisposition.ts`, `queue/queueStatus.ts`).

import type { StatusKind } from "../../components/ui/StatusPill";
import { productKeyOf, type InventoryItem, type SaleRecord } from "./types";

export const EXPIRY_WARNING_DAYS = 30;

/** Wider caution window used at billing time — a batch this close to expiry is
 *  fine to sell (FEFO wants it sold first) but the operator should see it. */
export const NEAR_EXPIRY_DAYS = 90;

/** Fallback GST slab when an item has no rate on record (most formulations are 12%). */
export const GST_RATE = 0.12;

/** A product with zero sales in this window (and stock on the shelf) is slow-moving. */
export const MOVEMENT_WINDOW_DAYS = 30;

/** Units sold in the movement window at or above this mark read as fast-moving. */
export const FAST_MOVING_MIN_UNITS = 30;

/** An item bought at least this many days ago is a refill-reminder candidate. */
export const REFILL_MIN_DAYS = 15;

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Whole days from `now` until an ISO date. Negative when already past. */
export function daysUntil(isoDate: string, now: Date = new Date()): number {
  const target = startOfDay(new Date(isoDate)).getTime();
  return Math.round((target - startOfDay(now).getTime()) / 86_400_000);
}

export type StockState = "expired" | "expiring" | "low" | "healthy";

type StockMeta = {
  kind: StatusKind;
  labelKey:
    | "pharmacy.stock.expired"
    | "pharmacy.stock.expiring"
    | "pharmacy.stock.low"
    | "pharmacy.stock.healthy";
};

const STATE_META: Record<StockState, StockMeta> = {
  expired: { kind: "critical", labelKey: "pharmacy.stock.expired" },
  expiring: { kind: "critical", labelKey: "pharmacy.stock.expiring" },
  low: { kind: "caution", labelKey: "pharmacy.stock.low" },
  healthy: { kind: "stable", labelKey: "pharmacy.stock.healthy" },
};

/**
 * Priority: expired → expiring → low → healthy. Pass `productQty` (total stock
 * across all batches of the product) where it is known — "low" is a statement
 * about the product on the shelf, not about one part-used batch.
 */
export function stockStateOf(
  item: InventoryItem,
  now: Date = new Date(),
  productQty?: number,
): StockState {
  const days = daysUntil(item.expiryDate, now);
  if (days < 0) return "expired";
  if (days <= EXPIRY_WARNING_DAYS) return "expiring";
  if (isLowStock(item, productQty)) return "low";
  return "healthy";
}

export function stockStateMeta(state: StockState) {
  return STATE_META[state];
}

export function isLowStock(item: InventoryItem, productQty?: number): boolean {
  return (productQty ?? item.stockQty) <= item.minStockLevel;
}

/** Total on-shelf quantity per product across its batch rows. */
export function productStockTotals(inventory: InventoryItem[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const it of inventory) {
    const key = productKeyOf(it);
    totals.set(key, (totals.get(key) ?? 0) + it.stockQty);
  }
  return totals;
}

/**
 * One reorderable batch id per product that is low on total shelf stock — the
 * seed for a "Reorder low stock" purchase order. Prefers a non-expired batch as
 * the product's reference row (an expired batch is used only when it is all we
 * have left of the product).
 */
export function lowStockReorderIds(inventory: InventoryItem[]): string[] {
  const totals = productStockTotals(inventory);
  const byProduct = new Map<string, InventoryItem>();
  for (const item of inventory) {
    const key = productKeyOf(item);
    if (!isLowStock(item, totals.get(key))) continue;
    const current = byProduct.get(key);
    if (!current || (isExpired(current) && !isExpired(item))) byProduct.set(key, item);
  }
  return [...byProduct.values()].map((i) => i.id);
}

export function isExpiringSoon(item: InventoryItem, now: Date = new Date()): boolean {
  return daysUntil(item.expiryDate, now) <= EXPIRY_WARNING_DAYS;
}

export function isExpired(item: InventoryItem, now: Date = new Date()): boolean {
  return daysUntil(item.expiryDate, now) < 0;
}

// ---- Prescription wait time ----

export function minutesSince(iso: string, now: Date = new Date()): number {
  return Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60_000));
}

/** Longer waits read as more urgent so the queue self-prioritises. */
export function waitKind(minutes: number): StatusKind {
  if (minutes >= 60) return "critical";
  if (minutes >= 30) return "caution";
  return "neutral";
}

// ---- Expiry tone at selection/billing time ----
// Colour is never the only cue: callers always render the date and days-left
// text; the tone just makes the nearest expiries pop (§6, §10).

export function expiryToneOf(days: number): StatusKind | null {
  if (days <= EXPIRY_WARNING_DAYS) return "critical"; // includes already expired
  if (days <= NEAR_EXPIRY_DAYS) return "caution";
  return null;
}

// ---- Money / GST ----

export function lineTotal(qty: number, unitPrice: number): number {
  return Math.round(qty * unitPrice);
}

export function gstOf(subtotal: number): number {
  return Math.round(subtotal * GST_RATE);
}

export function gstRateOf(line: { gstRate?: number } | undefined): number {
  return line?.gstRate ?? GST_RATE;
}

export type TaxableLine = { qty: number; unitPrice: number; gstRate?: number };

export type GstSlab = {
  /** Fraction, e.g. 0.12. */
  rate: number;
  taxable: number;
  tax: number;
};

export type GstBreakup = {
  /** Pre-discount sum of lines. */
  subtotal: number;
  /** ₹ removed by the bill-level discount. */
  discount: number;
  /** Post-discount value GST is charged on. */
  taxable: number;
  /** Per-slab detail, ascending by rate. CGST = SGST = tax / 2. */
  slabs: GstSlab[];
  gstAmount: number;
  /** What the customer pays, rounded to the rupee. */
  grandTotal: number;
};

/**
 * Slab-wise GST on a bill. The bill-level discount is applied proportionally to
 * every line before tax, which is how Indian retail pharmacy bills compute the
 * taxable value. Intermediate figures stay paise-exact; only the grand total
 * rounds to the rupee.
 */
export function gstBreakupOf(lines: TaxableLine[], discountPct = 0): GstBreakup {
  const factor = 1 - Math.min(Math.max(discountPct, 0), 100) / 100;
  const byRate = new Map<number, { taxable: number }>();
  let subtotal = 0;

  for (const l of lines) {
    const amount = l.qty * l.unitPrice;
    subtotal += amount;
    const rate = gstRateOf(l);
    const slab = byRate.get(rate) ?? { taxable: 0 };
    slab.taxable += amount * factor;
    byRate.set(rate, slab);
  }

  const slabs: GstSlab[] = [...byRate.entries()]
    .map(([rate, { taxable }]) => ({ rate, taxable, tax: taxable * rate }))
    .sort((a, b) => a.rate - b.rate);

  const taxable = subtotal * factor;
  const gstAmount = slabs.reduce((s, x) => s + x.tax, 0);
  return {
    subtotal,
    discount: subtotal - taxable,
    taxable,
    slabs,
    gstAmount,
    grandTotal: Math.round(taxable + gstAmount),
  };
}

/** ₹ owed back for returning `qty` of a billed line (GST-inclusive, net of the bill discount). */
export function refundValue(
  line: { unitPrice: number; gstRate?: number },
  qty: number,
  discountPct = 0,
): number {
  const factor = 1 - Math.min(Math.max(discountPct, 0), 100) / 100;
  return qty * line.unitPrice * factor * (1 + gstRateOf(line));
}

// ---- Sales velocity (fast / slow movers) ----

/**
 * Units sold per *product* (not per batch — see `productKeyOf`) inside the last
 * `days`. Returns and cancellations are not netted out; velocity is about
 * demand, not net stock change.
 */
export function soldQtyByProduct(
  sales: SaleRecord[],
  inventory: InventoryItem[],
  days: number = MOVEMENT_WINDOW_DAYS,
  now: Date = new Date(),
): Map<string, number> {
  const productByItemId = new Map(inventory.map((i) => [i.id, productKeyOf(i)]));
  const cutoff = now.getTime() - days * 86_400_000;
  const sold = new Map<string, number>();
  for (const sale of sales) {
    if (new Date(sale.date).getTime() < cutoff) continue;
    for (const line of sale.lines) {
      const key = productByItemId.get(line.itemId);
      if (!key) continue;
      sold.set(key, (sold.get(key) ?? 0) + line.qty);
    }
  }
  return sold;
}

export type MovementClass = "fast" | "slow";

/** Fast ≥ threshold; slow = nothing sold in the window; in between = no label. */
export function movementClassOf(soldQty: number): MovementClass | null {
  if (soldQty <= 0) return "slow";
  if (soldQty >= FAST_MOVING_MIN_UNITS) return "fast";
  return null;
}

/** ₹ tied up in the given batches at selling rate. */
export function stockValueOf(items: InventoryItem[]): number {
  return items.reduce((s, i) => s + i.stockQty * i.unitPrice, 0);
}
