import { BellRing, MessageCircle, MessageSquare, Receipt, Stethoscope } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { StatusPill } from "../../../components/ui/StatusPill";
import {
  formatINR,
  formatIndianDate,
  formatIndianMobile,
  formatIsoDateTime,
} from "../../../lib/format";
import { PAYMENT_MODE_META, PRESCRIPTION_STATUS_META } from "../types";
import {
  refillCandidatesOf,
  smsLink,
  whatsAppLink,
  type HistoryEntry,
  type Person,
  type RefillCandidate,
} from "./peopleSelectors";

type PatientDetailPaneProps = {
  person: Person;
};

// One person's pharmacy record: who they are, what may be due for refill, and
// everything they bought or were prescribed — newest first.
export function PatientDetailPane({ person }: PatientDetailPaneProps) {
  const { t } = useTranslation();
  const refills = refillCandidatesOf(person);
  const visits = person.history.length;

  function compose(kind: "whatsapp" | "sms", candidate?: RefillCandidate) {
    if (!person.mobile) return;
    const message = candidate
      ? t("pharmacy.patients.refillMsg", { name: person.name, item: candidate.itemName })
      : t("pharmacy.patients.genericMsg", { name: person.name });
    const url =
      kind === "whatsapp" ? whatsAppLink(person.mobile, message) : smsLink(person.mobile, message);
    window.open(url, "_blank", "noopener");
  }

  return (
    <div className="flex flex-col gap-[var(--space-field)]">
      {/* Identity header — name + every identifier we hold (§6). */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[length:var(--font-size-body)] font-[var(--fw-semibold)] text-[var(--color-text)] whitespace-normal">
            {person.name}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
            {person.mobile ? (
              <span className="tabular-nums">{formatIndianMobile(person.mobile)}</span>
            ) : (
              <span className="text-[var(--color-text-muted)]">
                {t("pharmacy.patients.noMobile")}
              </span>
            )}
            {person.mrn && (
              <span className="tabular-nums">
                {t("pharmacy.patients.mrn", { mrn: person.mrn })}
              </span>
            )}
            <span className="tabular-nums">
              {t("pharmacy.patients.visits", { count: visits })}
            </span>
            <span className="tabular-nums">
              {t("pharmacy.patients.spend", { amount: formatINR(person.totalSpend) })}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={<MessageCircle className="w-[var(--icon)] h-[var(--icon)]" />}
            disabled={!person.mobile}
            onClick={() => compose("whatsapp")}
          >
            {t("pharmacy.patients.whatsapp")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={<MessageSquare className="w-[var(--icon)] h-[var(--icon)]" />}
            disabled={!person.mobile}
            onClick={() => compose("sms")}
          >
            {t("pharmacy.patients.sms")}
          </Button>
        </div>
      </div>

      {/* Refill watch — items likely running out, most overdue first. */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <BellRing aria-hidden className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-caution)]" />
          <h4 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
            {t("pharmacy.patients.refillTitle")}
          </h4>
        </div>
        {refills.length === 0 ? (
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
            {t("pharmacy.patients.noRefills")}
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-[var(--color-border)]">
            {refills.map((c) => (
              <li key={c.itemName} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <div className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)] whitespace-normal">
                    {c.itemName}
                  </div>
                  <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                    {t("pharmacy.patients.lastBought", {
                      qty: c.qty,
                      unit: c.unit,
                      date: formatIndianDate(new Date(c.lastPurchasedAt)),
                      days: c.daysAgo,
                    })}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  leadingIcon={<MessageCircle className="w-[var(--icon)] h-[var(--icon)]" />}
                  disabled={!person.mobile}
                  aria-label={t("pharmacy.patients.remindAria", { item: c.itemName })}
                  onClick={() => compose("whatsapp", c)}
                >
                  {t("pharmacy.patients.remind")}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {!person.mobile && refills.length > 0 && (
          <p className="mt-2 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
            {t("pharmacy.patients.noMobileHint")}
          </p>
        )}
      </Card>

      {/* History — bills and prescriptions interleaved, newest first. */}
      <div className="flex flex-col gap-2">
        <h4 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)]">
          {t("pharmacy.patients.historyTitle")}
        </h4>
        <ul className="flex flex-col gap-2">
          {person.history.map((entry) =>
            entry.kind === "sale" ? (
              <SaleEntry key={`s-${entry.sale.id}`} entry={entry} />
            ) : (
              <RxEntry key={`p-${entry.prescription.id}`} entry={entry} />
            ),
          )}
        </ul>
      </div>
    </div>
  );
}

function SaleEntry({ entry }: { entry: Extract<HistoryEntry, { kind: "sale" }> }) {
  const { t } = useTranslation();
  const { sale } = entry;
  const returned = sale.lines.some((l) => l.returnedQty > 0);

  return (
    <li className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 min-w-0">
          <Receipt aria-hidden className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-text-muted)] shrink-0" />
          <span className="font-[var(--fw-semibold)] text-[length:var(--font-size-sm)] text-[var(--color-text)] tabular-nums">
            {sale.invoiceNo}
          </span>
          <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
            {formatIsoDateTime(sale.date)}
          </span>
        </span>
        <span className="inline-flex items-center gap-2">
          {sale.paymentMode && (
            <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
              {t(PAYMENT_MODE_META[sale.paymentMode].labelKey)}
            </span>
          )}
          <span className="font-[var(--fw-semibold)] text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text)]">
            {formatINR(sale.total)}
          </span>
        </span>
      </div>
      {/* Full drug names — never truncated (§6). */}
      <p className="mt-1 text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] whitespace-normal">
        {sale.lines.map((l) => `${l.name} × ${l.qty}`).join(" · ")}
      </p>
      {returned && (
        <p className="mt-0.5 text-[length:var(--font-size-xs)] text-[var(--color-caution)]">
          {t("pharmacy.patients.hasReturns")}
        </p>
      )}
    </li>
  );
}

function RxEntry({ entry }: { entry: Extract<HistoryEntry, { kind: "prescription" }> }) {
  const { t } = useTranslation();
  const { prescription } = entry;
  const meta = PRESCRIPTION_STATUS_META[prescription.status];

  return (
    <li className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 min-w-0">
          <Stethoscope aria-hidden className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-text-muted)] shrink-0" />
          <span className="font-[var(--fw-semibold)] text-[length:var(--font-size-sm)] text-[var(--color-text)]">
            {t("pharmacy.patients.rxFrom", { doctor: prescription.doctorName })}
          </span>
          <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
            {formatIsoDateTime(prescription.createdAt)}
          </span>
        </span>
        <StatusPill kind={meta.kind} label={t(meta.labelKey)} />
      </div>
      <p className="mt-1 text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] whitespace-normal">
        {prescription.items.map((i) => i.name).join(" · ")}
      </p>
    </li>
  );
}
