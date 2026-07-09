// Derives a person-centric view from what the pharmacy already records: sales
// (walk-in customers) and prescriptions (EMR patients). There is no patient
// master in this module yet, so identity is merged by normalised display name —
// good enough for the mock store, but real identity resolution (UHID/mobile)
// must happen server-side when the backend lands.

import { REFILL_MIN_DAYS } from "../stockStatus";
import type { Prescription, SaleRecord } from "../types";

export type HistoryEntry =
  | { kind: "sale"; at: string; sale: SaleRecord }
  | { kind: "prescription"; at: string; prescription: Prescription };

export type Person = {
  /** Normalised-name key. Stable within the mock data only. */
  id: string;
  name: string;
  mobile?: string;
  mrn?: string;
  /** ISO timestamp of the most recent visit (sale or prescription). */
  lastVisit: string;
  /** ₹ across all bills (net as billed; returns are not netted out here). */
  totalSpend: number;
  /** Newest first. */
  history: HistoryEntry[];
};

function keyOf(name: string): string {
  return name.trim().toLowerCase();
}

export function buildPeople(sales: SaleRecord[], prescriptions: Prescription[]): Person[] {
  const byKey = new Map<string, Person>();

  function upsert(name: string, entry: HistoryEntry, extras: { mobile?: string; mrn?: string }) {
    const key = keyOf(name);
    let person = byKey.get(key);
    if (!person) {
      person = { id: key, name: name.trim(), lastVisit: entry.at, totalSpend: 0, history: [] };
      byKey.set(key, person);
    }
    if (extras.mobile && !person.mobile) person.mobile = extras.mobile;
    if (extras.mrn && !person.mrn) person.mrn = extras.mrn;
    person.history.push(entry);
  }

  for (const sale of sales) {
    const name = sale.customerName ?? sale.patientName;
    if (!name?.trim()) continue; // anonymous walk-in — nothing to attach history to
    upsert(name, { kind: "sale", at: sale.date, sale }, {
      mobile: sale.customerMobile,
      mrn: sale.mrn,
    });
  }

  for (const rx of prescriptions) {
    if (!rx.patientName.trim()) continue;
    upsert(rx.patientName, { kind: "prescription", at: rx.createdAt, prescription: rx }, {
      mrn: rx.mrn,
    });
  }

  const people = [...byKey.values()];
  for (const person of people) {
    person.history.sort((a, b) => b.at.localeCompare(a.at));
    person.lastVisit = person.history[0]!.at;
    person.totalSpend = person.history.reduce(
      (s, h) => (h.kind === "sale" ? s + h.sale.total : s),
      0,
    );
  }
  // Most recently seen first — the person at the counter is usually recent.
  return people.sort((a, b) => b.lastVisit.localeCompare(a.lastVisit));
}

export function searchPeople(people: Person[], query: string): Person[] {
  const q = query.trim().toLowerCase();
  if (!q) return people;
  const digits = q.replace(/\D/g, "");
  return people.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      (digits.length >= 4 && p.mobile?.includes(digits)) ||
      p.mrn?.toLowerCase().includes(q),
  );
}

// ---- Refill watch ----

export type RefillCandidate = {
  itemName: string;
  unit: string;
  qty: number;
  /** ISO timestamp of the most recent purchase of this item. */
  lastPurchasedAt: string;
  daysAgo: number;
};

/**
 * Items this person last bought at least `REFILL_MIN_DAYS` ago — likely running
 * out if taken regularly. Judged on the *latest* purchase of each item so a
 * refill already bought drops off the list. Most overdue first.
 */
export function refillCandidatesOf(person: Person, now: Date = new Date()): RefillCandidate[] {
  const latest = new Map<string, RefillCandidate>();
  for (const h of person.history) {
    if (h.kind !== "sale") continue;
    for (const line of h.sale.lines) {
      if (line.qty - line.returnedQty <= 0) continue; // fully returned — not consumed
      const current = latest.get(line.name);
      if (current && current.lastPurchasedAt >= h.at) continue;
      latest.set(line.name, {
        itemName: line.name,
        unit: line.unit,
        qty: line.qty - line.returnedQty,
        lastPurchasedAt: h.at,
        daysAgo: Math.floor((now.getTime() - new Date(h.at).getTime()) / 86_400_000),
      });
    }
  }
  return [...latest.values()]
    .filter((c) => c.daysAgo >= REFILL_MIN_DAYS)
    .sort((a, b) => b.daysAgo - a.daysAgo);
}

// ---- Reminder compose links (WhatsApp / SMS) ----
// The UI never sends anything itself — it opens the operator's own WhatsApp/SMS
// app with the message pre-filled, so a human always reviews before sending.

export function whatsAppLink(mobile10: string, message: string): string {
  return `https://wa.me/91${mobile10}?text=${encodeURIComponent(message)}`;
}

export function smsLink(mobile10: string, message: string): string {
  return `sms:+91${mobile10}?body=${encodeURIComponent(message)}`;
}
