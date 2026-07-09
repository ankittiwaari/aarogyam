// Single source of truth for the pharmacy module's mutable state. Lifting it here
// lets dispensing (counter), the store master view (inventory), goods-receipt
// (procurement), patients and reports all read and mutate the *same* inventory —
// so a GRN posted in Procurement immediately shows up as stock in the Inventory
// dashboard, and a dispense at the counter draws stock down everywhere. Swap the
// provider's useState for TanStack Query mutations when the backend lands.

import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type {
  InventoryItem,
  PaymentMode,
  Prescription,
  PrescriptionItem,
  PurchaseOrder,
  SaleRecord,
  StockMovement,
  Vendor,
} from "./types";

export type CounterCartLine = { itemId: string; qty: number };

// The in-progress walk-in bill lives in the store (not in the CounterSale
// component) so switching to Inventory or Reports mid-sale never loses a
// half-built cart — tab panels unmount when inactive (§8: never lose typed data).
export type CounterDraft = {
  lines: CounterCartLine[];
  /** Bill-level discount, 0–100. */
  discountPct: number;
  paymentMode: PaymentMode;
  customerName: string;
  /** As typed; normalised on billing. */
  customerMobile: string;
};

export const EMPTY_COUNTER_DRAFT: CounterDraft = {
  lines: [],
  discountPct: 0,
  paymentMode: "CASH",
  customerName: "",
  customerMobile: "",
};

export type NewPoInput = {
  vendorId: string;
  date: string;
  items: { itemId: string; orderedQty: number }[];
};

export type GrnLine = {
  itemId: string;
  genericName: string;
  unit: string;
  orderedQty: number;
  unitPrice: number;
  receivedQty: number;
  batchNo: string;
  /** ISO `yyyy-MM-dd`. */
  expiryDate: string;
};

export type PharmacyStore = {
  isLoading: boolean;
  inventory: InventoryItem[];
  prescriptions: Prescription[];
  purchaseOrders: PurchaseOrder[];
  vendors: Vendor[];
  sales: SaleRecord[];
  movements: StockMovement[];

  getItem: (id: string) => InventoryItem | undefined;

  counterDraft: CounterDraft;
  setCounterDraft: Dispatch<SetStateAction<CounterDraft>>;
  resetCounterDraft: () => void;

  /** Records an EMR dispense: draws stock down, updates the Rx, raises an invoice. */
  dispensePrescription: (
    prescriptionId: string,
    items: PrescriptionItem[],
  ) => SaleRecord;
  /** Bills the walk-in draft: draws stock down, raises an invoice, clears the draft. */
  recordCounterSale: (draft: CounterDraft) => SaleRecord;
  /** Returns dispensed items to stock against an existing invoice. */
  processReturn: (saleId: string, returns: { itemId: string; qty: number }[]) => void;

  transferStock: (itemId: string, toStore: string, qty: number, reason: string) => void;
  adjustStock: (itemId: string, delta: number, reason: string) => void;

  createPurchaseOrder: (input: NewPoInput, submit: boolean) => PurchaseOrder;
  submitPo: (poId: string) => void;
  approvePo: (poId: string) => void;
  /** Posts a goods-receipt note: adds received batches to Main Store, closes the PO. */
  postGrn: (poId: string, lines: GrnLine[]) => void;
};

export const PharmacyStoreContext = createContext<PharmacyStore | null>(null);

export function usePharmacyStore(): PharmacyStore {
  const ctx = useContext(PharmacyStoreContext);
  if (!ctx) {
    throw new Error("usePharmacyStore must be used within a PharmacyStoreProvider");
  }
  return ctx;
}
