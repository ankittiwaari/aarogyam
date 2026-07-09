import { CheckCircle2, PackageCheck, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Drawer } from "../../../components/ui/Drawer";
import { StatusPill } from "../../../components/ui/StatusPill";
import { formatINRExact, formatIndianDate } from "../../../lib/format";
import { PO_STATUS_META, type PurchaseOrder } from "../types";

type PoDetailDrawerProps = {
  po: PurchaseOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (id: string) => void;
  onApprove: (id: string) => void;
  /** The host closes this drawer before opening the GRN drawer — overlays are
   *  never stacked. */
  onReceive: (po: PurchaseOrder) => void;
};

// Quick-look drawer for one purchase order: what was ordered, from whom, where
// it sits in the draft → approval → receipt lifecycle, and the next action.
export function PoDetailDrawer({
  po,
  open,
  onOpenChange,
  onSubmit,
  onApprove,
  onReceive,
}: PoDetailDrawerProps) {
  const { t } = useTranslation();
  if (!po) return null;

  const meta = PO_STATUS_META[po.status];

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("pharmacy.po.detailTitle", { no: po.poNumber })}
      description={po.vendorName}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
          {po.status === "DRAFT" && (
            <Button
              variant="primary"
              leadingIcon={<Send className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={() => onSubmit(po.id)}
            >
              {t("pharmacy.po.submit")}
            </Button>
          )}
          {po.status === "PENDING_APPROVAL" && (
            <Button
              variant="primary"
              leadingIcon={<CheckCircle2 className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={() => onApprove(po.id)}
            >
              {t("pharmacy.po.approve")}
            </Button>
          )}
          {po.status === "APPROVED" && (
            <Button
              variant="primary"
              leadingIcon={<PackageCheck className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={() => {
                onOpenChange(false);
                onReceive(po);
              }}
            >
              {t("pharmacy.po.receive")}
            </Button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-[var(--space-field)]">
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3">
          <Fact label={t("pharmacy.po.col.vendor")}>{po.vendorName}</Fact>
          <Fact label={t("pharmacy.po.col.date")}>
            <span className="tabular-nums">{formatIndianDate(new Date(po.date))}</span>
          </Fact>
          <Fact label={t("pharmacy.po.col.status")}>
            <StatusPill kind={meta.kind} label={t(meta.labelKey)} />
          </Fact>
          <Fact label={t("pharmacy.po.col.total")}>
            <span className="tabular-nums font-[var(--fw-semibold)]">
              {formatINRExact(po.totalAmount)}
            </span>
          </Fact>
        </dl>

        <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
          <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
            <thead>
              <tr className="bg-[var(--color-surface-2)] text-left">
                <th scope="col" className="px-3 py-2 font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
                  {t("pharmacy.po.lineItem")}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.po.orderQty")}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.po.rate")}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-[var(--fw-semibold)] text-[var(--color-text-secondary)] whitespace-nowrap">
                  {t("pharmacy.po.lineTotal")}
                </th>
              </tr>
            </thead>
            <tbody>
              {po.items.map((line) => (
                <tr key={line.itemId} className="border-t border-[var(--color-border)]">
                  <td className="px-3 py-2.5">
                    <div className="font-[var(--fw-medium)] text-[var(--color-text)] whitespace-normal">
                      {line.name}
                    </div>
                    {line.genericName !== line.name && (
                      <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                        {line.genericName}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                    {line.orderedQty} {line.unit}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
                    {formatINRExact(line.unitPrice)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
                    {formatINRExact(line.orderedQty * line.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[var(--color-border-strong)] bg-[var(--color-surface-2)]">
                <td colSpan={3} className="px-3 py-2.5 text-right font-[var(--fw-semibold)] text-[var(--color-text)]">
                  {t("pharmacy.po.total")}
                </td>
                <td className="px-3 py-2.5 text-right font-[var(--fw-semibold)] tabular-nums text-[var(--color-text)]">
                  {formatINRExact(po.totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {po.status === "RECEIVED" && (
          <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
            {t("pharmacy.po.receivedDetail")}
          </p>
        )}
      </div>
    </Drawer>
  );
}

function Fact({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">{label}</dt>
      <dd className="text-[length:var(--font-size-sm)] text-[var(--color-text)]">{children}</dd>
    </div>
  );
}
