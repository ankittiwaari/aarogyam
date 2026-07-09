import { PackagePlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Skeleton";
import { StatusPill } from "../../../components/ui/StatusPill";
import { formatINRExact, formatIndianDate } from "../../../lib/format";
import {
  daysUntil,
  isExpired,
  isLowStock,
  movementClassOf,
  stockStateMeta,
  stockStateOf,
} from "../stockStatus";
import { productKeyOf, type InventoryItem } from "../types";

type InventoryTableProps = {
  items: InventoryItem[];
  isLoading?: boolean;
  /** Units sold per product in the movement window (see `soldQtyByProduct`).
   *  When provided, a "Sold (30d)" column with fast/slow labels is shown. */
  soldByProduct?: Map<string, number>;
  /** Total on-shelf qty per product across batches (see `productStockTotals`).
   *  Makes the low-stock status product-aware instead of per-batch. */
  productTotals?: Map<string, number>;
  /** Renders a reorder shortcut on low-stock rows. */
  onReorder?: (item: InventoryItem) => void;
};

export function InventoryTable({
  items,
  isLoading = false,
  soldByProduct,
  productTotals,
  onReorder,
}: InventoryTableProps) {
  const { t } = useTranslation();
  const showMovement = soldByProduct !== undefined;
  const cols = 6 + (showMovement ? 1 : 0) + (onReorder ? 1 : 0);

  return (
    <div className="overflow-x-auto border border-[var(--color-border)] rounded-[var(--radius-lg)]">
      <table className="w-full border-collapse text-[length:var(--font-size-sm)]">
        <thead>
          <tr className="bg-[var(--color-surface-2)] text-left">
            <Th className="min-w-[220px]">{t("pharmacy.inv.col.item")}</Th>
            <Th>{t("pharmacy.inv.col.batch")}</Th>
            <Th>{t("pharmacy.inv.col.expiry")}</Th>
            <Th className="text-right">{t("pharmacy.inv.col.stock")}</Th>
            {showMovement && <Th className="text-right">{t("pharmacy.inv.col.sold30")}</Th>}
            <Th className="text-right">{t("pharmacy.inv.col.unitPrice")}</Th>
            <Th>{t("pharmacy.inv.col.status")}</Th>
            {onReorder && (
              <Th>
                <span className="sr-only">{t("pharmacy.inv.col.actions")}</span>
              </Th>
            )}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} className="border-t border-[var(--color-border)]">
                {Array.from({ length: cols }).map((__, c) => (
                  <td key={c} className="px-3 py-2.5">
                    <Skeleton className="h-4 w-full" />
                  </td>
                ))}
              </tr>
            ))
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={cols} className="px-3 py-10 text-center text-[var(--color-text-secondary)]">
                {t("pharmacy.inv.empty")}
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <InventoryRow
                key={item.id}
                item={item}
                soldQty={soldByProduct?.get(productKeyOf(item))}
                productQty={productTotals?.get(productKeyOf(item))}
                showMovement={showMovement}
                onReorder={onReorder}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function InventoryRow({
  item,
  soldQty,
  productQty,
  showMovement,
  onReorder,
}: {
  item: InventoryItem;
  soldQty: number | undefined;
  productQty: number | undefined;
  showMovement: boolean;
  onReorder?: (item: InventoryItem) => void;
}) {
  const { t } = useTranslation();
  const state = stockStateOf(item, new Date(), productQty);
  const meta = stockStateMeta(state);
  const days = daysUntil(item.expiryDate);
  const movement = showMovement ? movementClassOf(soldQty ?? 0) : null;
  // Reorder is offered where it is actionable: the product is short and this
  // batch is still sellable (expired stock is a write-off, not a reorder line).
  const canReorder = onReorder && isLowStock(item, productQty) && !isExpired(item);

  return (
    <tr className="border-t border-[var(--color-border)] hover:bg-[var(--color-surface-2)]">
      <th scope="row" className="text-left px-3 py-2.5 font-[var(--fw-regular)]">
        <span className="block font-[var(--fw-semibold)] text-[var(--color-text)] whitespace-normal">
          {item.genericName}
        </span>
        <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] whitespace-normal">
          {item.brandName}
          {item.manufacturer && ` · ${item.manufacturer}`}
        </span>
        <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
          {item.store}
        </span>
      </th>
      <td className="px-3 py-2.5 text-[var(--color-text-secondary)] tabular-nums whitespace-nowrap">
        {item.batchNo}
      </td>
      <td className="px-3 py-2.5 tabular-nums whitespace-nowrap text-[var(--color-text)]">
        {formatIndianDate(new Date(item.expiryDate))}
        <span
          className="block text-[length:var(--font-size-xs)]"
          style={{
            color:
              days < 0
                ? "var(--color-critical)"
                : days <= 30
                  ? "var(--color-caution)"
                  : "var(--color-text-muted)",
          }}
        >
          {days < 0
            ? t("pharmacy.inv.expiredAgo", { days: Math.abs(days) })
            : t("pharmacy.inv.expiresIn", { days })}
        </span>
      </td>
      {/* Stock + units explicit; min level shown so "low" is justified (§6). */}
      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
        {item.stockQty} {item.unit}
        <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
          {productQty !== undefined && productQty !== item.stockQty
            ? t("pharmacy.inv.productTotal", { qty: productQty, min: item.minStockLevel })
            : t("pharmacy.inv.min", { qty: item.minStockLevel })}
        </span>
      </td>
      {showMovement && (
        <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text)]">
          {soldQty ?? 0} {item.unit}
          {movement && (
            <span
              className="block text-[length:var(--font-size-xs)]"
              style={{
                color: movement === "slow" ? "var(--color-caution)" : "var(--color-text-muted)",
              }}
            >
              {movement === "fast" ? t("pharmacy.inv.fastMover") : t("pharmacy.inv.slowMover")}
            </span>
          )}
        </td>
      )}
      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
        {formatINRExact(item.unitPrice)}
        {item.hsnCode && (
          <span className="block text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
            {t("pharmacy.gst.lineInfo", {
              hsn: item.hsnCode,
              pct: Math.round((item.gstRate ?? 0.12) * 100),
            })}
          </span>
        )}
      </td>
      <td className="px-3 py-2.5">
        <StatusPill kind={meta.kind} label={t(meta.labelKey)} />
      </td>
      {onReorder && (
        <td className="px-2 py-2.5 text-right">
          {canReorder && (
            <Button
              variant="ghost"
              size="sm"
              leadingIcon={<PackagePlus className="w-[var(--icon)] h-[var(--icon)]" />}
              aria-label={t("pharmacy.inv.reorderAria", { name: item.genericName })}
              onClick={() => onReorder(item)}
            >
              {t("pharmacy.inv.reorder")}
            </Button>
          )}
        </td>
      )}
    </tr>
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
