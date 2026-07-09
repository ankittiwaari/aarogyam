// Mock state for the Pharmacy & Supply Chain module. Replace each factory with a
// TanStack Query hook once the backend exists; the shapes (see `types.ts`) are the
// contract. Dates are generated relative to "now" so the low-stock / expiring /
// slow-moving guarantees hold whenever the app is run.

import { gstBreakupOf } from "./stockStatus";
import type {
  InventoryItem,
  PaymentMode,
  Prescription,
  PurchaseOrder,
  SaleLine,
  SaleRecord,
  SaleType,
  Vendor,
} from "./types";

/** ISO `yyyy-MM-dd`, `days` from today (negative = past). */
function isoDay(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/** ISO timestamp, `min` minutes before now. */
function isoMinutesAgo(min: number): string {
  return new Date(Date.now() - min * 60_000).toISOString();
}

// 16 batch rows. Low stock (qty < min): inv_2, inv_8. Expiring ≤30d: inv_6.
// Near-expiry ≤90d: inv_16 (second Calpol batch — exercises FEFO ordering).
// Already expired: inv_13. Zero sales in 30d (slow): inv_12. Everything else healthy.
export function makeMockInventory(): InventoryItem[] {
  return [
    { id: "inv_1", genericName: "Paracetamol 500 mg", brandName: "Calpol", manufacturer: "GSK", batchNo: "PCM240A", expiryDate: isoDay(410), stockQty: 1240, minStockLevel: 300, unitPrice: 1.2, unit: "tablet", store: "Main Store", hsnCode: "30049099", gstRate: 0.12 },
    { id: "inv_2", genericName: "Amoxicillin 500 mg", brandName: "Mox", manufacturer: "Sun Pharma", batchNo: "AMX231", expiryDate: isoDay(260), stockQty: 40, minStockLevel: 150, unitPrice: 4.5, unit: "capsule", store: "Main Store", hsnCode: "30041020", gstRate: 0.12 },
    { id: "inv_3", genericName: "Azithromycin 500 mg", brandName: "Azithral", manufacturer: "Alembic", batchNo: "AZ556", expiryDate: isoDay(500), stockQty: 380, minStockLevel: 100, unitPrice: 11, unit: "tablet", store: "Main Store", hsnCode: "30042019", gstRate: 0.12 },
    { id: "inv_4", genericName: "Pantoprazole 40 mg", brandName: "Pan-40", manufacturer: "Alkem", batchNo: "PN880", expiryDate: isoDay(600), stockQty: 760, minStockLevel: 200, unitPrice: 3.2, unit: "tablet", store: "Main Store", hsnCode: "30049099", gstRate: 0.12 },
    { id: "inv_5", genericName: "Metformin 500 mg", brandName: "Glycomet", manufacturer: "USV", batchNo: "MET112", expiryDate: isoDay(720), stockQty: 980, minStockLevel: 250, unitPrice: 1.6, unit: "tablet", store: "Main Store", hsnCode: "30049099", gstRate: 0.12 },
    { id: "inv_6", genericName: "Amlodipine 5 mg", brandName: "Amlong", manufacturer: "Micro Labs", batchNo: "AML071", expiryDate: isoDay(18), stockQty: 220, minStockLevel: 150, unitPrice: 1.1, unit: "tablet", store: "Main Store", hsnCode: "30049099", gstRate: 0.12 },
    { id: "inv_7", genericName: "Atorvastatin 10 mg", brandName: "Atorva", manufacturer: "Zydus", batchNo: "ATV905", expiryDate: isoDay(540), stockQty: 540, minStockLevel: 150, unitPrice: 2.4, unit: "tablet", store: "Main Store", hsnCode: "30049069", gstRate: 0.12 },
    { id: "inv_8", genericName: "Cefixime 200 mg", brandName: "Taxim-O", manufacturer: "Alkem", batchNo: "CFX340", expiryDate: isoDay(300), stockQty: 60, minStockLevel: 120, unitPrice: 9.5, unit: "tablet", store: "Main Store", hsnCode: "30042019", gstRate: 0.12 },
    { id: "inv_9", genericName: "Ondansetron 4 mg/2 mL", brandName: "Emeset", manufacturer: "Cipla", batchNo: "OND220", expiryDate: isoDay(420), stockQty: 300, minStockLevel: 80, unitPrice: 7.8, unit: "ampoule", store: "Main Store", hsnCode: "30049099", gstRate: 0.12 },
    { id: "inv_10", genericName: "Insulin Human 40 IU/mL", brandName: "Huminsulin R", manufacturer: "Eli Lilly", batchNo: "INS660", expiryDate: isoDay(210), stockQty: 95, minStockLevel: 40, unitPrice: 145, unit: "vial", store: "Main Store", hsnCode: "30043110", gstRate: 0.05 },
    { id: "inv_11", genericName: "Ceftriaxone 1 g", brandName: "Monocef", manufacturer: "Aristo", batchNo: "CFT410", expiryDate: isoDay(365), stockQty: 260, minStockLevel: 100, unitPrice: 28, unit: "vial", store: "Main Store", hsnCode: "30042019", gstRate: 0.12 },
    { id: "inv_12", genericName: "Ringer Lactate 500 mL", brandName: "RL-Claris", manufacturer: "Otsuka", batchNo: "RL770", expiryDate: isoDay(330), stockQty: 540, minStockLevel: 150, unitPrice: 42, unit: "bottle", store: "Main Store", hsnCode: "30049099", gstRate: 0.12 },
    { id: "inv_13", genericName: "Diclofenac 50 mg", brandName: "Voveran", manufacturer: "Novartis", batchNo: "DCF150", expiryDate: isoDay(-10), stockQty: 410, minStockLevel: 200, unitPrice: 1.3, unit: "tablet", store: "Main Store", hsnCode: "30049099", gstRate: 0.12 },
    { id: "inv_14", genericName: "Salbutamol 100 mcg", brandName: "Asthalin HFA", manufacturer: "Cipla", batchNo: "SAL090", expiryDate: isoDay(280), stockQty: 130, minStockLevel: 50, unitPrice: 125, unit: "inhaler", store: "Main Store", hsnCode: "30049090", gstRate: 0.12 },
    { id: "inv_15", genericName: "Omeprazole 20 mg", brandName: "Omez", manufacturer: "Dr. Reddy's", batchNo: "OMZ515", expiryDate: isoDay(480), stockQty: 700, minStockLevel: 200, unitPrice: 2.1, unit: "capsule", store: "Main Store", hsnCode: "30049099", gstRate: 0.12 },
    { id: "inv_16", genericName: "Paracetamol 500 mg", brandName: "Calpol", manufacturer: "GSK", batchNo: "PCM241B", expiryDate: isoDay(55), stockQty: 180, minStockLevel: 300, unitPrice: 1.2, unit: "tablet", store: "Main Store", hsnCode: "30049099", gstRate: 0.12 },
  ];
}

export function makeMockPrescriptions(): Prescription[] {
  return [
    {
      id: "rx_1",
      patientName: "Ramesh Kumar",
      mrn: "MRN-50231",
      doctorName: "Dr. Kavita Rao",
      status: "PENDING",
      createdAt: isoMinutesAgo(6),
      ward: "OPD · General Medicine",
      items: [
        { drugId: "inv_1", name: "Paracetamol 500 mg tablet", unit: "tablet", prescribedQty: 10, dispensedQty: 0, isSubstituted: false },
        { drugId: "inv_2", name: "Amoxicillin 500 mg capsule", unit: "capsule", prescribedQty: 21, dispensedQty: 0, isSubstituted: false },
        { drugId: "inv_4", name: "Pantoprazole 40 mg tablet", unit: "tablet", prescribedQty: 10, dispensedQty: 0, isSubstituted: false },
      ],
    },
    {
      id: "rx_2",
      patientName: "Sunita Devi",
      mrn: "MRN-50244",
      doctorName: "Dr. Suresh Menon",
      status: "PENDING",
      createdAt: isoMinutesAgo(24),
      ward: "OPD · ENT",
      items: [
        { drugId: "inv_3", name: "Azithromycin 500 mg tablet", unit: "tablet", prescribedQty: 3, dispensedQty: 0, isSubstituted: false },
        { drugId: "inv_8", name: "Cefixime 200 mg tablet", unit: "tablet", prescribedQty: 10, dispensedQty: 0, isSubstituted: false },
      ],
    },
    {
      id: "rx_3",
      patientName: "Mohammed Irfan",
      mrn: "MRN-50198",
      doctorName: "Dr. Rahul Desai",
      status: "PENDING",
      createdAt: isoMinutesAgo(42),
      ward: "OPD · Cardiology",
      items: [
        { drugId: "inv_6", name: "Amlodipine 5 mg tablet", unit: "tablet", prescribedQty: 30, dispensedQty: 0, isSubstituted: false },
        { drugId: "inv_7", name: "Atorvastatin 10 mg tablet", unit: "tablet", prescribedQty: 30, dispensedQty: 0, isSubstituted: false },
        { drugId: "inv_5", name: "Metformin 500 mg tablet", unit: "tablet", prescribedQty: 60, dispensedQty: 0, isSubstituted: false },
      ],
    },
    {
      id: "rx_4",
      patientName: "Lakshmi Nair",
      mrn: "MRN-50090",
      doctorName: "Dr. Anil Kapoor",
      status: "PARTIAL",
      createdAt: isoMinutesAgo(73),
      ward: "IPD · Ward B · Bed 12",
      items: [
        { drugId: "inv_11", name: "Ceftriaxone 1 g vial", unit: "vial", prescribedQty: 6, dispensedQty: 3, isSubstituted: false },
        { drugId: "inv_9", name: "Ondansetron 4 mg/2 mL ampoule", unit: "ampoule", prescribedQty: 4, dispensedQty: 4, isSubstituted: false },
      ],
    },
    {
      id: "rx_5",
      patientName: "Arjun Pillai",
      mrn: "MRN-50171",
      doctorName: "Dr. Meera Joshi",
      status: "PENDING",
      createdAt: isoMinutesAgo(3),
      ward: "OPD · Pulmonology",
      items: [
        { drugId: "inv_14", name: "Salbutamol 100 mcg inhaler", unit: "inhaler", prescribedQty: 1, dispensedQty: 0, isSubstituted: false },
        { drugId: "inv_15", name: "Omeprazole 20 mg capsule", unit: "capsule", prescribedQty: 14, dispensedQty: 0, isSubstituted: false },
      ],
    },
  ];
}

export function makeMockVendors(): Vendor[] {
  return [
    { id: "ven_1", name: "MediSupply Distributors Pvt Ltd", contactPerson: "Rajesh Khanna", phone: "9876543210", reliabilityScore: 5 },
    { id: "ven_2", name: "Sun Pharma Distribution", contactPerson: "Priya Menon", phone: "9823011223", reliabilityScore: 4 },
    { id: "ven_3", name: "Apex Healthcare Agencies", contactPerson: "Imran Sayyed", phone: "9700456789", reliabilityScore: 3 },
    { id: "ven_4", name: "Cipla Direct", contactPerson: "Anita Desai", phone: "9911002233", reliabilityScore: 4 },
  ];
}

function poTotal(items: PurchaseOrder["items"]): number {
  return items.reduce((sum, l) => sum + l.orderedQty * l.unitPrice, 0);
}

export function makeMockPurchaseOrders(): PurchaseOrder[] {
  const draft: PurchaseOrder["items"] = [
    { itemId: "inv_2", name: "Amoxicillin 500 mg", genericName: "Amoxicillin 500 mg", unit: "capsule", orderedQty: 500, unitPrice: 4.4 },
    { itemId: "inv_8", name: "Cefixime 200 mg", genericName: "Cefixime 200 mg", unit: "tablet", orderedQty: 400, unitPrice: 9.3 },
  ];
  const pending: PurchaseOrder["items"] = [
    { itemId: "inv_4", name: "Pantoprazole 40 mg", genericName: "Pantoprazole 40 mg", unit: "tablet", orderedQty: 1000, unitPrice: 3.0 },
    { itemId: "inv_7", name: "Atorvastatin 10 mg", genericName: "Atorvastatin 10 mg", unit: "tablet", orderedQty: 600, unitPrice: 2.3 },
  ];
  const approved: PurchaseOrder["items"] = [
    { itemId: "inv_2", name: "Amoxicillin 500 mg", genericName: "Amoxicillin 500 mg", unit: "capsule", orderedQty: 800, unitPrice: 4.4 },
    { itemId: "inv_13", name: "Diclofenac 50 mg", genericName: "Diclofenac 50 mg", unit: "tablet", orderedQty: 1000, unitPrice: 1.25 },
    { itemId: "inv_6", name: "Amlodipine 5 mg", genericName: "Amlodipine 5 mg", unit: "tablet", orderedQty: 600, unitPrice: 1.05 },
  ];
  const received: PurchaseOrder["items"] = [
    { itemId: "inv_14", name: "Salbutamol 100 mcg", genericName: "Salbutamol 100 mcg", unit: "inhaler", orderedQty: 100, unitPrice: 120 },
    { itemId: "inv_15", name: "Omeprazole 20 mg", genericName: "Omeprazole 20 mg", unit: "capsule", orderedQty: 1000, unitPrice: 2.0 },
  ];

  return [
    { id: "po_1", poNumber: "PO-2026-0148", vendorId: "ven_1", vendorName: "MediSupply Distributors Pvt Ltd", date: isoDay(-1), status: "DRAFT", items: draft, totalAmount: poTotal(draft) },
    { id: "po_2", poNumber: "PO-2026-0149", vendorId: "ven_2", vendorName: "Sun Pharma Distribution", date: isoDay(-2), status: "PENDING_APPROVAL", items: pending, totalAmount: poTotal(pending) },
    { id: "po_3", poNumber: "PO-2026-0150", vendorId: "ven_3", vendorName: "Apex Healthcare Agencies", date: isoDay(-4), status: "APPROVED", items: approved, totalAmount: poTotal(approved) },
    { id: "po_4", poNumber: "PO-2026-0151", vendorId: "ven_4", vendorName: "Cipla Direct", date: isoDay(-9), status: "RECEIVED", items: received, totalAmount: poTotal(received) },
  ];
}

// Sales history spread over the last 30 days: feeds Returns lookup, the Patients
// tab (history + refill watch), Reports (register, GST summary, movers) and the
// fast/slow-moving signals in Inventory. Newest first.
export function makeMockSales(): SaleRecord[] {
  const items = new Map(makeMockInventory().map((i) => [i.id, i]));

  function line(id: string, qty: number): SaleLine {
    const it = items.get(id);
    if (!it) throw new Error(`mock sale references unknown item ${id}`);
    return {
      itemId: id,
      name: `${it.genericName} (${it.brandName})`,
      unit: it.unit,
      qty,
      unitPrice: it.unitPrice,
      returnedQty: 0,
      batchNo: it.batchNo,
      expiryDate: it.expiryDate,
      gstRate: it.gstRate,
      hsnCode: it.hsnCode,
    };
  }

  type Seed = {
    id: string;
    invoiceNo: string;
    type: SaleType;
    minutesAgo: number;
    lines: SaleLine[];
    discountPct?: number;
    paymentMode?: PaymentMode;
    patientName?: string;
    mrn?: string;
    customerName?: string;
    customerMobile?: string;
  };

  function sale(seed: Seed): SaleRecord {
    const b = gstBreakupOf(seed.lines, seed.discountPct ?? 0);
    return {
      id: seed.id,
      invoiceNo: seed.invoiceNo,
      type: seed.type,
      date: isoMinutesAgo(seed.minutesAgo),
      lines: seed.lines,
      subtotal: b.subtotal,
      discountPct: seed.discountPct ?? 0,
      gstAmount: b.gstAmount,
      total: b.grandTotal,
      paymentMode: seed.paymentMode,
      patientName: seed.patientName,
      mrn: seed.mrn,
      customerName: seed.customerName,
      customerMobile: seed.customerMobile,
    };
  }

  return [
    sale({ id: "sale_1", invoiceNo: "INV-2026-3349", type: "COUNTER", minutesAgo: 300, paymentMode: "UPI", customerName: "Suresh Patil", customerMobile: "9876501234", lines: [line("inv_14", 1), line("inv_15", 14)] }),
    // Multi-slab bill (insulin 5% + paracetamol 12%) with a 5% discount.
    sale({ id: "sale_2", invoiceNo: "INV-2026-3348", type: "COUNTER", minutesAgo: 1200, paymentMode: "CARD", discountPct: 5, customerName: "Anita Joshi", customerMobile: "9900112233", lines: [line("inv_10", 2), line("inv_1", 10)] }),
    sale({ id: "sale_3", invoiceNo: "INV-2026-3347", type: "EMR", minutesAgo: 1560, patientName: "Geeta Rao", mrn: "MRN-50200", lines: [line("inv_3", 3), line("inv_8", 10)] }),
    sale({ id: "sale_4", invoiceNo: "INV-2026-3346", type: "COUNTER", minutesAgo: 2880, paymentMode: "CASH", customerName: "Kavita Sharma", customerMobile: "9820011223", lines: [line("inv_1", 20), line("inv_4", 10)] }),
    sale({ id: "sale_5", invoiceNo: "INV-2026-3345", type: "EMR", minutesAgo: 4320, patientName: "Lakshmi Nair", mrn: "MRN-50090", lines: [line("inv_11", 3), line("inv_9", 2)] }),
    // Anonymous walk-in — customer capture is optional for cash sales.
    sale({ id: "sale_6", invoiceNo: "INV-2026-3344", type: "COUNTER", minutesAgo: 8640, paymentMode: "CASH", lines: [line("inv_14", 1)] }),
    sale({ id: "sale_7", invoiceNo: "INV-2026-3343", type: "COUNTER", minutesAgo: 11520, paymentMode: "CASH", customerName: "Kavita Sharma", customerMobile: "9820011223", lines: [line("inv_5", 60), line("inv_4", 30)] }),
    // Credit (udhaar) sale — name + mobile are mandatory for these.
    sale({ id: "sale_8", invoiceNo: "INV-2026-3342", type: "COUNTER", minutesAgo: 17280, paymentMode: "CREDIT", customerName: "Ramesh Kumar", customerMobile: "9811122233", lines: [line("inv_1", 15), line("inv_2", 21)] }),
    sale({ id: "sale_9", invoiceNo: "INV-2026-3341", type: "COUNTER", minutesAgo: 21600, paymentMode: "CASH", customerName: "Sunita Devi", customerMobile: "9822001100", lines: [line("inv_1", 10)] }),
    // Chronic-therapy purchase ~25 days old — appears in the refill watch.
    sale({ id: "sale_10", invoiceNo: "INV-2026-3340", type: "COUNTER", minutesAgo: 36000, paymentMode: "CASH", customerName: "Mohammed Irfan", customerMobile: "9822334455", lines: [line("inv_6", 30), line("inv_7", 30), line("inv_5", 60)] }),
  ];
}
