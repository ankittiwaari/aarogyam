import { CheckCircle2, PackageCheck, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Skeleton";
import { StatusPill } from "../../../components/ui/StatusPill";
import { formatINR, formatIndianDate } from "../../../lib/format";
import { PO_STATUS_META, type PurchaseOrder } from "../types";

type PurchaseOrderTableProps = {
  orders: PurchaseOrder[];
  isLoading?: boolean;
  /** Opens the PO detail drawer (triggered from the PO number). */
  onOpen: (po: PurchaseOrder) => void;
  onSubmit: (id: string) => void;
  onApprove: (id: string) => void;
  onReceive: (po: PurchaseOrder) => void;
};

const COLS = 7;

export function PurchaseOrderTable({
  orders,
  isLoading = false,
  onOpen,
  onSubmit,
  onApprove,
  onReceive,
}: PurchaseOrderTableProps) {
  const { t } = useTranslation();

  return (
    <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
      <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr className="bg-[var(--color-surface-2)] text-left">
            <Th>{t("pharmacy.po.col.number")}</Th>
            <Th className="min-w-[200px]">{t("pharmacy.po.col.vendor")}</Th>
            <Th>{t("pharmacy.po.col.date")}</Th>
            <Th className="text-right">{t("pharmacy.po.col.items")}</Th>
            <Th className="text-right">{t("pharmacy.po.col.total")}</Th>
            <Th>{t("pharmacy.po.col.status")}</Th>
            <th scope="col" className="px-3 py-2 text-right">
              <span className="sr-only">{t("pharmacy.po.col.actions")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <tr key={i} className="border-t border-[var(--color-border)]">
                {Array.from({ length: COLS }).map((__, c) => (
                  <td key={c} className="px-3 py-2.5">
                    <Skeleton className="h-4 w-full" />
                  </td>
                ))}
              </tr>
            ))
          ) : orders.length === 0 ? (
            <tr>
              <td colSpan={COLS} className="px-3 py-10 text-center text-[var(--color-text-secondary)]">
                {t("pharmacy.po.empty")}
              </td>
            </tr>
          ) : (
            orders.map((po) => {
              const meta = PO_STATUS_META[po.status];
              return (
                <tr key={po.id} className="border-t border-[var(--color-border)] hover:bg-[var(--color-surface-2)]">
                  <th scope="row" className="text-left px-3 py-2.5 tabular-nums whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpen(po)}
                      aria-label={t("pharmacy.po.openAria", { no: po.poNumber })}
                      className="font-[var(--fw-semibold)] text-[var(--color-primary)] hover:underline focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] rounded-[var(--radius-sm)]"
                    >
                      {po.poNumber}
                    </button>
                  </th>
                  <td className="px-3 py-2.5 text-[var(--color-text-secondary)] whitespace-normal">
                    {po.vendorName}
                  </td>
                  <td className="px-3 py-2.5 text-[var(--color-text-secondary)] tabular-nums whitespace-nowrap">
                    {formatIndianDate(new Date(po.date))}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-[var(--color-text-secondary)]">
                    {po.items.length}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                    {formatINR(po.totalAmount)}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusPill kind={meta.kind} label={t(meta.labelKey)} />
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    {po.status === "DRAFT" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        leadingIcon={<Send className="w-[var(--icon)] h-[var(--icon)]" />}
                        onClick={() => onSubmit(po.id)}
                      >
                        {t("pharmacy.po.submit")}
                      </Button>
                    )}
                    {po.status === "PENDING_APPROVAL" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        leadingIcon={<CheckCircle2 className="w-[var(--icon)] h-[var(--icon)]" />}
                        onClick={() => onApprove(po.id)}
                      >
                        {t("pharmacy.po.approve")}
                      </Button>
                    )}
                    {po.status === "APPROVED" && (
                      <Button
                        variant="primary"
                        size="sm"
                        leadingIcon={<PackageCheck className="w-[var(--icon)] h-[var(--icon)]" />}
                        onClick={() => onReceive(po)}
                      >
                        {t("pharmacy.po.receive")}
                      </Button>
                    )}
                    {po.status === "RECEIVED" && (
                      <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                        {t("pharmacy.po.receivedNote")}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={`font-[var(--fw-semibold)] text-[var(--color-text-secondary)] px-3 py-2 whitespace-nowrap ${className ?? ""}`}
    >
      {children}
    </th>
  );
}
