import {
  AlertTriangle,
  ArrowLeftRight,
  CalendarX2,
  PackagePlus,
  PackageX,
  Search,
  TrendingDown,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { KpiCard } from "../../../components/patterns/KpiCard";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { useToast } from "../../../components/ui/useToast";
import { CreatePoDrawer } from "../procurement/CreatePoDrawer";
import {
  daysUntil,
  isExpired,
  isLowStock,
  lowStockReorderIds,
  movementClassOf,
  productStockTotals,
  soldQtyByProduct,
  stockStateOf,
  EXPIRY_WARNING_DAYS,
  type StockState,
} from "../stockStatus";
import { productKeyOf, STORES, type InventoryItem } from "../types";
import { usePharmacyStore } from "../usePharmacyStore";
import { InventoryTable } from "./InventoryTable";
import { StockTransferDrawer } from "./StockTransferDrawer";

type Filter = "all" | "low" | "expiring" | "expired" | "slow" | "fast" | "healthy";

const URGENCY_RANK: Record<StockState, number> = { expired: 0, expiring: 1, low: 2, healthy: 3 };

export function InventoryDashboard() {
  const { t } = useTranslation();
  const { inventory, sales, isLoading } = usePharmacyStore();
  const { showToast } = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [store, setStore] = useState("all");
  const [transferOpen, setTransferOpen] = useState(false);
  // Remounting the drawer via `poSeed` re-applies `initialItemIds` cleanly on
  // every open, without the drawer having to sync props into state.
  const [poOpen, setPoOpen] = useState(false);
  const [poItemIds, setPoItemIds] = useState<string[]>([]);
  const [poSeed, setPoSeed] = useState(0);

  const productTotals = productStockTotals(inventory);
  const soldByProduct = soldQtyByProduct(sales, inventory);
  const totalOf = (i: InventoryItem) => productTotals.get(productKeyOf(i)) ?? i.stockQty;
  const soldOf = (i: InventoryItem) => soldByProduct.get(productKeyOf(i)) ?? 0;

  // KPI counts. Low and slow are judged per product (a part-used batch of a
  // well-stocked medicine is not "low"; a fresh batch of a fast seller is not
  // "slow"); expiry is inherently per batch.
  const lowProducts = new Set(
    inventory.filter((i) => isLowStock(i, totalOf(i))).map(productKeyOf),
  );
  const expiringCount = inventory.filter((i) => {
    const d = daysUntil(i.expiryDate);
    return d >= 0 && d <= EXPIRY_WARNING_DAYS;
  }).length;
  const expiredCount = inventory.filter((i) => isExpired(i)).length;
  const isSlowRow = (i: InventoryItem) => i.stockQty > 0 && !isExpired(i) && soldOf(i) === 0;
  const slowProducts = new Set(inventory.filter(isSlowRow).map(productKeyOf));

  const q = query.trim().toLowerCase();
  const filtered = inventory
    .filter((i) => store === "all" || i.store === store)
    .filter((i) =>
      q
        ? `${i.genericName} ${i.brandName} ${i.manufacturer ?? ""} ${i.batchNo}`
            .toLowerCase()
            .includes(q)
        : true,
    )
    .filter((i) => {
      const d = daysUntil(i.expiryDate);
      switch (filter) {
        case "low":
          return isLowStock(i, totalOf(i));
        case "expiring":
          return d >= 0 && d <= EXPIRY_WARNING_DAYS;
        case "expired":
          return d < 0;
        case "slow":
          return isSlowRow(i);
        case "fast":
          return movementClassOf(soldOf(i)) === "fast";
        case "healthy":
          return stockStateOf(i, new Date(), totalOf(i)) === "healthy";
        default:
          return true;
      }
    })
    .sort((a, b) => {
      // Urgency first: what needs action today floats to the top of the list.
      const ra = URGENCY_RANK[stockStateOf(a, new Date(), totalOf(a))];
      const rb = URGENCY_RANK[stockStateOf(b, new Date(), totalOf(b))];
      if (ra !== rb) return ra - rb;
      if (ra <= 1) return daysUntil(a.expiryDate) - daysUntil(b.expiryDate);
      return a.genericName.localeCompare(b.genericName);
    });

  function toggle(next: Filter) {
    setFilter((curr) => (curr === next ? "all" : next));
  }

  function openPo(itemIds: string[]) {
    setPoItemIds(itemIds);
    setPoSeed((s) => s + 1);
    setPoOpen(true);
  }

  function reorderAllLow() {
    openPo(lowStockReorderIds(inventory));
  }

  const activeCard = "border-[var(--color-primary)]";

  return (
    <div className="flex flex-col gap-[var(--space-section)]">
      {/* Alert KPIs — click to filter the list below; colour + icon + text (§6, §10). */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label={t("pharmacy.inv.alert.low")}
          value={lowProducts.size}
          unit={t("pharmacy.inv.kpi.products")}
          icon={PackageX}
          loading={isLoading}
          status={
            lowProducts.size > 0
              ? { kind: "caution", label: t("pharmacy.inv.kpi.actNow") }
              : undefined
          }
          onClick={() => toggle("low")}
          ariaLabel={t("pharmacy.inv.kpi.lowAria", { count: lowProducts.size })}
          className={filter === "low" ? activeCard : undefined}
        />
        <KpiCard
          label={t("pharmacy.inv.alert.expiring")}
          value={expiringCount}
          unit={t("pharmacy.inv.kpi.batches")}
          icon={CalendarX2}
          loading={isLoading}
          status={
            expiringCount > 0
              ? { kind: "critical", label: t("pharmacy.inv.kpi.actNow") }
              : undefined
          }
          onClick={() => toggle("expiring")}
          ariaLabel={t("pharmacy.inv.kpi.expiringAria", { count: expiringCount })}
          className={filter === "expiring" ? activeCard : undefined}
        />
        <KpiCard
          label={t("pharmacy.inv.alert.expired")}
          value={expiredCount}
          unit={t("pharmacy.inv.kpi.batches")}
          icon={AlertTriangle}
          loading={isLoading}
          status={
            expiredCount > 0
              ? { kind: "critical", label: t("pharmacy.inv.kpi.writeOff") }
              : undefined
          }
          onClick={() => toggle("expired")}
          ariaLabel={t("pharmacy.inv.kpi.expiredAria", { count: expiredCount })}
          className={filter === "expired" ? activeCard : undefined}
        />
        <KpiCard
          label={t("pharmacy.inv.alert.slow")}
          value={slowProducts.size}
          unit={t("pharmacy.inv.kpi.products")}
          icon={TrendingDown}
          loading={isLoading}
          status={
            slowProducts.size > 0
              ? { kind: "caution", label: t("pharmacy.inv.kpi.review") }
              : undefined
          }
          onClick={() => toggle("slow")}
          ariaLabel={t("pharmacy.inv.kpi.slowAria", { count: slowProducts.size })}
          className={filter === "slow" ? activeCard : undefined}
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-end gap-3 justify-between">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5 w-[280px] max-w-full">
            <label htmlFor="inv-search" className="block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]">
              {t("pharmacy.inv.search")}
            </label>
            <Input
              id="inv-search"
              value={query}
              placeholder={t("pharmacy.inv.searchPlaceholder")}
              leadingIcon={<Search className="w-[var(--icon)] h-[var(--icon)]" />}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5 w-[180px] max-w-full">
            <label htmlFor="inv-store" className="block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]">
              {t("pharmacy.inv.storeFilter")}
            </label>
            <Select id="inv-store" value={store} onChange={(e) => setStore(e.target.value)}>
              <option value="all">{t("pharmacy.inv.allStores")}</option>
              {STORES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1.5 w-[200px] max-w-full">
            <label htmlFor="inv-filter" className="block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]">
              {t("pharmacy.inv.filter")}
            </label>
            <Select id="inv-filter" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
              <option value="all">{t("pharmacy.inv.filterAll")}</option>
              <option value="low">{t("pharmacy.inv.alert.low")}</option>
              <option value="expiring">{t("pharmacy.inv.alert.expiring")}</option>
              <option value="expired">{t("pharmacy.inv.alert.expired")}</option>
              <option value="slow">{t("pharmacy.inv.alert.slow")}</option>
              <option value="fast">{t("pharmacy.inv.filterFast")}</option>
              <option value="healthy">{t("pharmacy.stock.healthy")}</option>
            </Select>
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {lowProducts.size > 0 && (
            <Button
              variant="secondary"
              leadingIcon={<PackagePlus className="w-[var(--icon)] h-[var(--icon)]" />}
              onClick={reorderAllLow}
            >
              {t("pharmacy.inv.reorderLow", { count: lowProducts.size })}
            </Button>
          )}
          <Button
            variant="primary"
            leadingIcon={<ArrowLeftRight className="w-[var(--icon)] h-[var(--icon)]" />}
            onClick={() => setTransferOpen(true)}
          >
            {t("pharmacy.inv.newTransfer")}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-muted)] tabular-nums">
            {t("pharmacy.inv.showing", { count: filtered.length, total: inventory.length })}
          </span>
          <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
            {t("pharmacy.inv.sortNote")}
          </span>
        </div>
        <InventoryTable
          items={filtered}
          isLoading={isLoading}
          soldByProduct={soldByProduct}
          productTotals={productTotals}
          onReorder={(item) => openPo([item.id])}
        />
      </div>

      <StockTransferDrawer
        open={transferOpen}
        onOpenChange={setTransferOpen}
        onComplete={(message) => showToast({ title: message, variant: "success" })}
      />

      <CreatePoDrawer
        key={poSeed}
        open={poOpen}
        onOpenChange={setPoOpen}
        initialItemIds={poItemIds}
        onComplete={(message) => showToast({ title: message, variant: "success" })}
      />
    </div>
  );
}
