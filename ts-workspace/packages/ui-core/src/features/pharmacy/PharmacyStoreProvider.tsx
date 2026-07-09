import { useEffect, useState, type ReactNode } from "react";
import { normalizeMobile } from "../../lib/format";
import {
  makeMockInventory,
  makeMockPrescriptions,
  makeMockPurchaseOrders,
  makeMockSales,
  makeMockVendors,
} from "./mockData";
import { gstBreakupOf } from "./stockStatus";
import {
  EMPTY_COUNTER_DRAFT,
  PharmacyStoreContext,
  type CounterDraft,
  type GrnLine,
  type NewPoInput,
  type PharmacyStore,
} from "./usePharmacyStore";
import type {
  InventoryItem,
  Prescription,
  PrescriptionItem,
  PrescriptionStatus,
  PurchaseOrder,
  SaleLine,
  SaleRecord,
  StockMovement,
} from "./types";

let seq = 0;
function genId(prefix: string): string {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}_${seq}`;
}

function recomputeStatus(items: PrescriptionItem[]): PrescriptionStatus {
  const anyDispensed = items.some((i) => i.dispensedQty > 0);
  const allDispensed = items.every((i) => i.dispensedQty >= i.prescribedQty);
  if (allDispensed) return "FULFILLED";
  if (anyDispensed) return "PARTIAL";
  return "PENDING";
}

function sumByItem(lines: { itemId: string; qty: number }[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const l of lines) map.set(l.itemId, (map.get(l.itemId) ?? 0) + l.qty);
  return map;
}

/** Batch/GST snapshot copied onto the bill so returns and reports stay traceable. */
function toSaleLine(inv: InventoryItem | undefined, base: Omit<SaleLine, "batchNo" | "expiryDate" | "gstRate" | "hsnCode">): SaleLine {
  return {
    ...base,
    batchNo: inv?.batchNo,
    expiryDate: inv?.expiryDate,
    gstRate: inv?.gstRate,
    hsnCode: inv?.hsnCode,
  };
}

export function PharmacyStoreProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState<InventoryItem[]>(makeMockInventory);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(makeMockPrescriptions);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(makeMockPurchaseOrders);
  const [vendors] = useState(makeMockVendors);
  const [sales, setSales] = useState<SaleRecord[]>(makeMockSales);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [counterDraft, setCounterDraft] = useState<CounterDraft>(EMPTY_COUNTER_DRAFT);

  // Simulate the initial fetch so every view can exercise its loading state (§9).
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const getItem = (id: string) => inventory.find((i) => i.id === id);

  function nextInvoiceNo(): string {
    return `INV-2026-${3340 + sales.length}`;
  }

  function resetCounterDraft() {
    setCounterDraft(EMPTY_COUNTER_DRAFT);
  }

  function dispensePrescription(
    prescriptionId: string,
    items: PrescriptionItem[],
  ): SaleRecord {
    const rx = prescriptions.find((p) => p.id === prescriptionId);
    const prevItems = rx?.items ?? [];

    // Bill + draw down stock by the *delta* dispensed in this transaction, so a
    // partial Rx (or one being topped up) doesn't double-count earlier quantities.
    const deltas = items.map((it, i) => {
      const prev = prevItems[i];
      const base = prev && prev.drugId === it.drugId ? prev.dispensedQty : 0;
      return { it, delta: Math.max(0, it.dispensedQty - base) };
    });

    const lines = deltas
      .filter((d) => d.delta > 0)
      .map((d) => {
        const inv = inventory.find((x) => x.id === d.it.drugId);
        return toSaleLine(inv, {
          itemId: d.it.drugId,
          name: d.it.name,
          unit: d.it.unit,
          qty: d.delta,
          unitPrice: inv?.unitPrice ?? 0,
          returnedQty: 0,
        });
      });

    const breakup = gstBreakupOf(lines);
    const sale: SaleRecord = {
      id: genId("sale"),
      invoiceNo: nextInvoiceNo(),
      type: "EMR",
      patientName: rx?.patientName,
      mrn: rx?.mrn,
      date: new Date().toISOString(),
      lines,
      subtotal: breakup.subtotal,
      discountPct: 0,
      gstAmount: breakup.gstAmount,
      total: breakup.grandTotal,
    };

    const dec = sumByItem(lines.map((l) => ({ itemId: l.itemId, qty: l.qty })));
    setInventory((prev) =>
      prev.map((it) =>
        dec.has(it.id)
          ? { ...it, stockQty: Math.max(0, it.stockQty - (dec.get(it.id) ?? 0)) }
          : it,
      ),
    );
    setPrescriptions((prev) =>
      prev.map((p) =>
        p.id === prescriptionId
          ? { ...p, items, status: recomputeStatus(items) }
          : p,
      ),
    );
    setSales((prev) => [sale, ...prev]);
    return sale;
  }

  function recordCounterSale(draft: CounterDraft): SaleRecord {
    const lines = draft.lines.map((c) => {
      const inv = inventory.find((x) => x.id === c.itemId);
      return toSaleLine(inv, {
        itemId: c.itemId,
        name: inv ? `${inv.genericName} (${inv.brandName})` : c.itemId,
        unit: inv?.unit ?? "unit",
        qty: c.qty,
        unitPrice: inv?.unitPrice ?? 0,
        returnedQty: 0,
      });
    });

    const breakup = gstBreakupOf(lines, draft.discountPct);
    const name = draft.customerName.trim();
    const mobile = normalizeMobile(draft.customerMobile);
    const sale: SaleRecord = {
      id: genId("sale"),
      invoiceNo: nextInvoiceNo(),
      type: "COUNTER",
      date: new Date().toISOString(),
      lines,
      subtotal: breakup.subtotal,
      discountPct: draft.discountPct,
      gstAmount: breakup.gstAmount,
      total: breakup.grandTotal,
      paymentMode: draft.paymentMode,
      customerName: name || undefined,
      customerMobile: mobile.length === 10 ? mobile : undefined,
    };

    const dec = sumByItem(draft.lines);
    setInventory((prev) =>
      prev.map((it) =>
        dec.has(it.id)
          ? { ...it, stockQty: Math.max(0, it.stockQty - (dec.get(it.id) ?? 0)) }
          : it,
      ),
    );
    setSales((prev) => [sale, ...prev]);
    resetCounterDraft();
    return sale;
  }

  function processReturn(saleId: string, returns: { itemId: string; qty: number }[]) {
    const inc = sumByItem(returns);
    setInventory((prev) =>
      prev.map((it) =>
        inc.has(it.id) ? { ...it, stockQty: it.stockQty + (inc.get(it.id) ?? 0) } : it,
      ),
    );
    setSales((prev) =>
      prev.map((s) =>
        s.id === saleId
          ? {
              ...s,
              lines: s.lines.map((l) => {
                const r = returns.find((x) => x.itemId === l.itemId);
                return r
                  ? { ...l, returnedQty: Math.min(l.qty, l.returnedQty + r.qty) }
                  : l;
              }),
            }
          : s,
      ),
    );
  }

  function transferStock(itemId: string, toStore: string, qty: number, reason: string) {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;
    setInventory((prev) =>
      prev.map((it) =>
        it.id === itemId ? { ...it, stockQty: Math.max(0, it.stockQty - qty) } : it,
      ),
    );
    setMovements((prev) => [
      {
        id: genId("mov"),
        itemId,
        itemName: `${item.genericName} (${item.brandName})`,
        fromStore: item.store,
        toStore,
        qty,
        reason,
        at: new Date().toISOString(),
      },
      ...prev,
    ]);
  }

  function adjustStock(itemId: string, delta: number, reason: string) {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;
    setInventory((prev) =>
      prev.map((it) =>
        it.id === itemId ? { ...it, stockQty: Math.max(0, it.stockQty + delta) } : it,
      ),
    );
    setMovements((prev) => [
      {
        id: genId("mov"),
        itemId,
        itemName: `${item.genericName} (${item.brandName})`,
        fromStore: item.store,
        toStore: item.store,
        qty: delta,
        reason,
        at: new Date().toISOString(),
      },
      ...prev,
    ]);
  }

  function createPurchaseOrder(input: NewPoInput, submit: boolean): PurchaseOrder {
    const vendor = vendors.find((v) => v.id === input.vendorId);
    const items = input.items.map((li) => {
      const inv = inventory.find((x) => x.id === li.itemId);
      return {
        itemId: li.itemId,
        name: inv?.genericName ?? li.itemId,
        genericName: inv?.genericName ?? li.itemId,
        unit: inv?.unit ?? "unit",
        orderedQty: li.orderedQty,
        unitPrice: inv?.unitPrice ?? 0,
      };
    });
    const po: PurchaseOrder = {
      id: genId("po"),
      poNumber: `PO-2026-${String(148 + purchaseOrders.length).padStart(4, "0")}`,
      vendorId: input.vendorId,
      vendorName: vendor?.name ?? "",
      date: input.date,
      status: submit ? "PENDING_APPROVAL" : "DRAFT",
      items,
      totalAmount: items.reduce((s, l) => s + l.orderedQty * l.unitPrice, 0),
    };
    setPurchaseOrders((prev) => [po, ...prev]);
    return po;
  }

  function submitPo(poId: string) {
    setPurchaseOrders((prev) =>
      prev.map((po) =>
        po.id === poId && po.status === "DRAFT"
          ? { ...po, status: "PENDING_APPROVAL" }
          : po,
      ),
    );
  }

  function approvePo(poId: string) {
    setPurchaseOrders((prev) =>
      prev.map((po) =>
        po.id === poId && po.status === "PENDING_APPROVAL"
          ? { ...po, status: "APPROVED" }
          : po,
      ),
    );
  }

  function postGrn(poId: string, lines: GrnLine[]) {
    const received = lines.filter((l) => l.receivedQty > 0);
    const newBatches: InventoryItem[] = received.map((l) => {
      const ref = inventory.find((x) => x.id === l.itemId);
      return {
        id: genId("inv"),
        genericName: l.genericName,
        brandName: ref?.brandName ?? l.genericName,
        manufacturer: ref?.manufacturer,
        batchNo: l.batchNo,
        expiryDate: l.expiryDate,
        stockQty: l.receivedQty,
        minStockLevel: ref?.minStockLevel ?? 0,
        unitPrice: l.unitPrice,
        unit: l.unit,
        store: "Main Store",
        hsnCode: ref?.hsnCode,
        gstRate: ref?.gstRate,
      };
    });
    setInventory((prev) => [...newBatches, ...prev]);
    setPurchaseOrders((prev) =>
      prev.map((po) => (po.id === poId ? { ...po, status: "RECEIVED" } : po)),
    );
  }

  const value: PharmacyStore = {
    isLoading,
    inventory,
    prescriptions,
    purchaseOrders,
    vendors,
    sales,
    movements,
    getItem,
    counterDraft,
    setCounterDraft,
    resetCounterDraft,
    dispensePrescription,
    recordCounterSale,
    processReturn,
    transferStock,
    adjustStock,
    createPurchaseOrder,
    submitPo,
    approvePo,
    postGrn,
  };

  return (
    <PharmacyStoreContext.Provider value={value}>
      {children}
    </PharmacyStoreContext.Provider>
  );
}
