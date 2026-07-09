import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Skeleton";
import { formatIndianMobile } from "../../../lib/format";
import type { PurchaseOrder, Vendor } from "../types";

type VendorsPanelProps = {
  vendors: Vendor[];
  purchaseOrders: PurchaseOrder[];
  isLoading?: boolean;
  /** Starts a new PO with this vendor pre-selected. */
  onCreatePo: (vendorId: string) => void;
};

const COLS = 5;

// Supplier directory: who to call, how reliable they have been, and how much is
// still in flight with them — plus a one-click "order from this vendor".
export function VendorsPanel({
  vendors,
  purchaseOrders,
  isLoading = false,
  onCreatePo,
}: VendorsPanelProps) {
  const { t } = useTranslation();

  const openPoCount = (vendorId: string) =>
    purchaseOrders.filter((po) => po.vendorId === vendorId && po.status !== "RECEIVED").length;

  return (
    <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
      <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr className="bg-[var(--color-surface-2)] text-left">
            <Th className="min-w-[200px]">{t("pharmacy.vendors.col.vendor")}</Th>
            <Th>{t("pharmacy.vendors.col.contact")}</Th>
            <Th>{t("pharmacy.vendors.col.reliability")}</Th>
            <Th className="text-right">{t("pharmacy.vendors.col.openPos")}</Th>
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
          ) : vendors.length === 0 ? (
            <tr>
              <td colSpan={COLS} className="px-3 py-10 text-center text-[var(--color-text-secondary)]">
                {t("pharmacy.vendors.empty")}
              </td>
            </tr>
          ) : (
            vendors.map((v) => {
              const open = openPoCount(v.id);
              return (
                <tr key={v.id} className="border-t border-[var(--color-border)] hover:bg-[var(--color-surface-2)]">
                  <th scope="row" className="text-left px-3 py-2.5 font-[var(--fw-semibold)] text-[var(--color-text)] whitespace-normal">
                    {v.name}
                  </th>
                  <td className="px-3 py-2.5 text-[var(--color-text-secondary)]">
                    <span className="block whitespace-normal">{v.contactPerson}</span>
                    <span className="block text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-muted)]">
                      {formatIndianMobile(v.phone)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {/* Stars + text: never a symbol-only rating (§10). */}
                    <span aria-hidden className="text-[var(--color-caution)]">
                      {"★".repeat(v.reliabilityScore)}
                    </span>
                    <span aria-hidden className="text-[var(--color-border-strong)]">
                      {"★".repeat(5 - v.reliabilityScore)}
                    </span>
                    <span className="ml-1.5 text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-secondary)]">
                      {t("pharmacy.vendors.reliability", { score: v.reliabilityScore })}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-[var(--color-text)]">
                    {open}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <Button
                      variant="secondary"
                      size="sm"
                      leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
                      aria-label={t("pharmacy.vendors.createPoAria", { name: v.name })}
                      onClick={() => onCreatePo(v.id)}
                    >
                      {t("pharmacy.po.create")}
                    </Button>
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
