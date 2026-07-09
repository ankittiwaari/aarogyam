// Domain types for the Pharmacy & Supply Chain module. These shapes are the
// contract the (future) backend must satisfy — the mock store in `mockData.ts`
// produces exactly these. Status → StatusPill mappings live here so every view
// renders a status identically (CLAUDE.md §6, §7: status is icon + text + colour).

import type { StatusKind } from "../../components/ui/StatusPill";

// ---- Inventory ----

export interface InventoryItem {
  id: string;
  genericName: string;
  brandName: string;
  batchNo: string;
  /** ISO `yyyy-MM-dd`. Formatted for display via `lib/format` → `dd/MM/yyyy`. */
  expiryDate: string;
  stockQty: number;
  minStockLevel: number;
  /** INR per `unit`. */
  unitPrice: number;
  /** Dispensing unit — always shown next to a quantity (§6: units explicit). */
  unit: string;
  /** Which store/sub-store holds this batch. */
  store: string;
  /** Marketing company (e.g., "Cipla") — a counter-search field. Optional until master data backfills. */
  manufacturer?: string;
  /** GST classification code printed on bills. */
  hsnCode?: string;
  /** GST fraction for this item (0.05, 0.12 …). Bills fall back to `GST_RATE` when absent. */
  gstRate?: number;
}

/**
 * One product can exist as several batch rows; sales velocity and reorder
 * suggestions aggregate by this key so a fresh batch of a fast seller is not
 * misread as slow-moving.
 */
export function productKeyOf(item: Pick<InventoryItem, "genericName" | "brandName">): string {
  return `${item.genericName}|${item.brandName}`;
}

// ---- Prescriptions (linked to EMR) ----

export type PrescriptionStatus = "PENDING" | "PARTIAL" | "FULFILLED";

export interface PrescriptionItem {
  /** References the prescribed `InventoryItem.id`. */
  drugId: string;
  /** Full drug name incl. strength + form. Never truncated (§6). */
  name: string;
  unit: string;
  prescribedQty: number;
  dispensedQty: number;
  isSubstituted: boolean;
  /** When substituted, the originally prescribed drug name (kept for the record). */
  substitutedFrom?: string;
}

export interface Prescription {
  id: string;
  patientName: string;
  mrn: string;
  doctorName: string;
  status: PrescriptionStatus;
  items: PrescriptionItem[];
  /** ISO timestamp — drives the time-elapsed badge in the queue. */
  createdAt: string;
  ward?: string;
}

// ---- Vendors ----

export interface Vendor {
  id: string;
  name: string;
  contactPerson: string;
  /** 10-digit Indian mobile (display via `formatIndianMobile`). */
  phone: string;
  /** 1–5. */
  reliabilityScore: number;
}

// ---- Purchase orders ----

export type PoStatus = "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "RECEIVED";

export interface PoLineItem {
  /** References an `InventoryItem.id` being reordered. */
  itemId: string;
  name: string;
  genericName: string;
  unit: string;
  orderedQty: number;
  unitPrice: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string;
  vendorName: string;
  /** ISO `yyyy-MM-dd`. */
  date: string;
  totalAmount: number;
  status: PoStatus;
  items: PoLineItem[];
}

// ---- Sales / dispense records (for Returns, Patients, Reports) ----

export type SaleType = "EMR" | "COUNTER";

export type PaymentMode = "CASH" | "UPI" | "CARD" | "CREDIT";

export const PAYMENT_MODES: readonly PaymentMode[] = ["CASH", "UPI", "CARD", "CREDIT"];

type PaymentModeMeta = {
  labelKey:
    | "pharmacy.payment.cash"
    | "pharmacy.payment.upi"
    | "pharmacy.payment.card"
    | "pharmacy.payment.credit";
};

export const PAYMENT_MODE_META: Record<PaymentMode, PaymentModeMeta> = {
  CASH: { labelKey: "pharmacy.payment.cash" },
  UPI: { labelKey: "pharmacy.payment.upi" },
  CARD: { labelKey: "pharmacy.payment.card" },
  CREDIT: { labelKey: "pharmacy.payment.credit" },
};

export interface SaleLine {
  itemId: string;
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
  returnedQty: number;
  /** Batch/expiry snapshot at billing time — keeps bills and returns traceable
   *  even after the inventory row changes. */
  batchNo?: string;
  expiryDate?: string;
  /** GST fraction applied to this line (falls back to `GST_RATE`). */
  gstRate?: number;
  hsnCode?: string;
}

export interface SaleRecord {
  id: string;
  invoiceNo: string;
  type: SaleType;
  patientName?: string;
  mrn?: string;
  /** ISO timestamp. */
  date: string;
  lines: SaleLine[];
  /** Grand total actually billed (₹, rounded to the rupee). */
  total: number;
  /** Pre-discount, pre-GST sum of lines (₹, paise-exact). */
  subtotal?: number;
  /** Bill-level discount applied to the taxable value (0–100). */
  discountPct?: number;
  /** Total GST charged on the bill (₹, paise-exact). */
  gstAmount?: number;
  paymentMode?: PaymentMode;
  /** Walk-in customer capture — enables returns lookup, udhaar and refill reminders. */
  customerName?: string;
  /** Normalised 10-digit mobile. */
  customerMobile?: string;
}

// ---- Stock movements (transfers + manual adjustments audit trail) ----

export interface StockMovement {
  id: string;
  itemId: string;
  itemName: string;
  fromStore: string;
  toStore: string;
  qty: number;
  reason: string;
  at: string;
}

export const STORES = [
  "Main Store",
  "ICU Pharmacy",
  "Ward B Cupboard",
  "OT Pharmacy",
  "Emergency Drug Cupboard",
] as const;

export type Store = (typeof STORES)[number];

// ---- Status → StatusPill metadata (single source of truth) ----
// labelKey is a literal union (not `string`) so the typed `t()` accepts it.

type RxStatusMeta = {
  kind: StatusKind;
  labelKey:
    | "pharmacy.rxStatus.pending"
    | "pharmacy.rxStatus.partial"
    | "pharmacy.rxStatus.fulfilled";
};

export const PRESCRIPTION_STATUS_META: Record<PrescriptionStatus, RxStatusMeta> = {
  PENDING: { kind: "pending", labelKey: "pharmacy.rxStatus.pending" },
  PARTIAL: { kind: "caution", labelKey: "pharmacy.rxStatus.partial" },
  FULFILLED: { kind: "stable", labelKey: "pharmacy.rxStatus.fulfilled" },
};

type PoStatusMeta = {
  kind: StatusKind;
  labelKey:
    | "pharmacy.poStatus.draft"
    | "pharmacy.poStatus.pendingApproval"
    | "pharmacy.poStatus.approved"
    | "pharmacy.poStatus.received";
};

export const PO_STATUS_META: Record<PoStatus, PoStatusMeta> = {
  DRAFT: { kind: "neutral", labelKey: "pharmacy.poStatus.draft" },
  PENDING_APPROVAL: { kind: "pending", labelKey: "pharmacy.poStatus.pendingApproval" },
  APPROVED: { kind: "stable", labelKey: "pharmacy.poStatus.approved" },
  RECEIVED: { kind: "neutral", labelKey: "pharmacy.poStatus.received" },
};
