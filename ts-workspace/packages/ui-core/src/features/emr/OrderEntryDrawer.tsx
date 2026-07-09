import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Combobox } from "../../components/ui/Combobox";
import { EmptyState } from "../../components/ui/EmptyState";
import { Drawer } from "../../components/ui/Drawer";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { cn } from "../../lib/cn";
import { ORDER_CATALOGS, searchOrderCatalog } from "./catalog";
import { ORDER_CATEGORIES, ORDER_CATEGORY_ICON } from "./orderCategory";
import { PatientIdentityStrip } from "./PatientIdentityStrip";
import type {
  ChartPatient,
  Order,
  OrderCategory,
  OrderPriority,
} from "./types";

const PRIORITIES: OrderPriority[] = ["routine", "urgent", "stat"];

type BasketItem = {
  key: string;
  category: OrderCategory;
  code: string;
  name: string;
  priority: OrderPriority;
  instructions: string;
};

type OrderEntryDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: ChartPatient;
  clinician: string;
  onAdd: (orders: Order[]) => void;
  makeId: () => string;
};

// Order entry across all five categories (lab / radiology / procedure / nursing /
// diet). Catalog-search + quick-picks build a basket; each line gets a priority
// and optional instructions before the batch is placed.
export function OrderEntryDrawer({
  open,
  onOpenChange,
  patient,
  clinician,
  onAdd,
  makeId,
}: OrderEntryDrawerProps) {
  const { t } = useTranslation();
  const [category, setCategory] = useState<OrderCategory>("lab");
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [comboboxKey, setComboboxKey] = useState(0);

  function addItem(code: string, name: string) {
    setBasket((b) => {
      if (b.some((i) => i.category === category && i.code === code)) return b;
      return [
        ...b,
        { key: `${category}-${code}-${comboboxKey}`, category, code, name, priority: "routine", instructions: "" },
      ];
    });
    setComboboxKey((k) => k + 1);
  }

  function updateItem(key: string, patch: Partial<BasketItem>) {
    setBasket((b) => b.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  }

  function removeItem(key: string) {
    setBasket((b) => b.filter((i) => i.key !== key));
  }

  function place() {
    if (basket.length === 0) return;
    const now = new Date().toISOString();
    const orders: Order[] = basket.map((i) => ({
      id: makeId(),
      category: i.category,
      code: i.code,
      name: i.name,
      priority: i.priority,
      status: "active",
      instructions: i.instructions.trim() || undefined,
      orderedBy: clinician,
      orderedAt: now,
    }));
    onAdd(orders);
    setBasket([]);
    onOpenChange(false);
  }

  const quickPicks = ORDER_CATALOGS[category].slice(0, 6);

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title={t("emr.orders.entryTitle")}
      description={t("emr.orders.entrySubtitle")}
      footer={
        <>
          <span className="mr-auto text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] tabular-nums">
            {t("emr.orders.basketCount", { count: basket.length })}
          </span>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button variant="primary" onClick={place} disabled={basket.length === 0}>
            {t("emr.orders.place", { count: basket.length })}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-[var(--space-field)]">
        <PatientIdentityStrip patient={patient} />

        {/* Category selector */}
        <div role="group" aria-label={t("emr.orders.categoryLabel")} className="flex flex-wrap gap-1.5">
          {ORDER_CATEGORIES.map((c) => {
            const Icon = ORDER_CATEGORY_ICON[c];
            const activeCat = category === c;
            const count = basket.filter((i) => i.category === c).length;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={activeCat}
                onClick={() => setCategory(c)}
                className={cn(
                  "inline-flex items-center gap-2 px-3 min-h-[var(--tap-min)] rounded-[var(--radius-md)] border",
                  "text-[length:var(--font-size-sm)] transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                  "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                  activeCat
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-[var(--fw-medium)]"
                    : "border-[var(--color-border-strong)] text-[var(--color-text)] hover:bg-[var(--color-surface-2)]",
                )}
              >
                <Icon className="w-4 h-4" aria-hidden />
                {t(`emr.orders.category.${c}`)}
                {count > 0 && (
                  <span className="tabular-nums text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                    ({count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search within the active category */}
        <Combobox
          key={comboboxKey}
          value={null}
          onChange={(item) => addItem(item.id, item.label)}
          search={(q) => searchOrderCatalog(category, q)}
          placeholder={t(`emr.orders.searchPlaceholder.${category}`)}
          emptyLabel={t("emr.noMatches")}
          loadingLabel={t("emr.searching")}
        />

        {/* Quick picks */}
        <div className="flex flex-wrap gap-1.5">
          {quickPicks.map((item) => {
            const added = basket.some(
              (i) => i.category === category && i.code === item.code,
            );
            return (
              <button
                key={item.code}
                type="button"
                disabled={added}
                onClick={() => addItem(item.code, item.name)}
                className={cn(
                  "inline-flex items-center gap-1 px-2.5 py-1 rounded-[var(--radius-full)] border text-[length:var(--font-size-xs)]",
                  "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                  added
                    ? "border-[var(--color-border)] text-[var(--color-text-muted)] opacity-60 cursor-not-allowed"
                    : "border-[var(--color-border-strong)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)]",
                )}
              >
                {!added && <Plus className="w-3 h-3" aria-hidden />}
                {item.name}
              </button>
            );
          })}
        </div>

        {/* Basket */}
        <div className="border-t border-[var(--color-border)] pt-[var(--space-field)]">
          <h3 className="text-[length:var(--font-size-sm)] font-[var(--fw-semibold)] text-[var(--color-text)] mb-2">
            {t("emr.orders.basketTitle")}
          </h3>
          {basket.length === 0 ? (
            <EmptyState
              className="py-6"
              title={t("emr.orders.basketEmptyTitle")}
              description={t("emr.orders.basketEmptyBody")}
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {basket.map((item) => {
                const Icon = ORDER_CATEGORY_ICON[item.category];
                return (
                  <li
                    key={item.key}
                    className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex items-center gap-2 min-w-0">
                        <Icon
                          className="w-4 h-4 shrink-0 text-[var(--color-text-muted)]"
                          aria-label={t(`emr.orders.category.${item.category}`)}
                        />
                        <span className="font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]">
                          {item.name}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={t("emr.orders.remove", { name: item.name })}
                        title={t("emr.orders.remove", { name: item.name })}
                        className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <label className="flex flex-col gap-1 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                        {t("emr.orders.priorityLabel")}
                        <Select
                          value={item.priority}
                          onChange={(e) =>
                            updateItem(item.key, {
                              priority: e.target.value as OrderPriority,
                            })
                          }
                          aria-label={t("emr.orders.priorityFor", { name: item.name })}
                        >
                          {PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {t(`emr.orders.priority.${p}`)}
                            </option>
                          ))}
                        </Select>
                      </label>
                      <label className="flex flex-col gap-1 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] sm:col-span-2">
                        {t("emr.orders.instructionsLabel")}
                        <Input
                          value={item.instructions}
                          onChange={(e) =>
                            updateItem(item.key, { instructions: e.target.value })
                          }
                          placeholder={t("emr.orders.instructionsPlaceholder")}
                          aria-label={t("emr.orders.instructionsFor", { name: item.name })}
                        />
                      </label>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </Drawer>
  );
}
