import { Search } from "lucide-react";
import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "../../../components/ui/Input";
import { cn } from "../../../lib/cn";
import { formatINRExact } from "../../../lib/format";
import { BatchExpiry } from "../BatchExpiry";
import { daysUntil, isExpired } from "../stockStatus";
import type { InventoryItem } from "../types";

type DrugSearchComboboxProps = {
  items: InventoryItem[];
  onSelect: (item: InventoryItem) => void;
  /** Hidden from results (already in the cart, or the prescribed drug itself). */
  excludeIds?: string[];
  placeholder?: string;
  autoFocus?: boolean;
  /** "sale" (default) blocks out-of-stock and expired batches — they must never
   *  reach a bill. "order" keeps them selectable: a product whose only batch is
   *  exhausted or expired is exactly what a purchase order is for. */
  purpose?: "sale" | "order";
};

const MAX_RESULTS = 8;

/** One string per batch covering every way staff ask for a medicine:
 *  brand, generic/composition, manufacturer, or the batch code itself. */
function searchText(it: InventoryItem): string {
  return `${it.genericName} ${it.brandName} ${it.manufacturer ?? ""} ${it.batchNo}`.toLowerCase();
}

// The counter search workhorse (§7): keyboard-first (↑↓ move, Enter select, Esc
// close), instant local filter. Sellable batches sort earliest-expiry-first
// (FEFO — sell the oldest stock first); expired batches stay visible so dead
// stock is not invisible, but they cannot be selected.
export function DrugSearchCombobox({
  items,
  onSelect,
  excludeIds = [],
  placeholder,
  autoFocus,
  purpose = "sale",
}: DrugSearchComboboxProps) {
  const { t } = useTranslation();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const blurTimer = useRef<number | null>(null);

  const q = query.trim().toLowerCase();
  const matches = q
    ? items
        .filter((it) => !excludeIds.includes(it.id))
        .filter((it) => searchText(it).includes(q))
        .sort((a, b) => {
          const aDead = isExpired(a) ? 1 : 0;
          const bDead = isExpired(b) ? 1 : 0;
          if (aDead !== bDead) return aDead - bDead;
          return daysUntil(a.expiryDate) - daysUntil(b.expiryDate);
        })
        .slice(0, MAX_RESULTS)
    : [];

  const showList = open && q.length > 0;

  function selectable(item: InventoryItem): boolean {
    if (purpose === "order") return true;
    return item.stockQty > 0 && !isExpired(item);
  }

  function choose(item: InventoryItem) {
    if (!selectable(item)) return;
    onSelect(item);
    setQuery("");
    setActive(0);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!showList) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = matches[active];
      if (item) choose(item);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <Input
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          showList && matches[active] ? `${listId}-${matches[active].id}` : undefined
        }
        autoFocus={autoFocus}
        value={query}
        placeholder={placeholder ?? t("pharmacy.counter.searchPlaceholder")}
        leadingIcon={<Search className="w-[var(--icon)] h-[var(--icon)]" />}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          blurTimer.current = window.setTimeout(() => setOpen(false), 120);
        }}
        onKeyDown={onKeyDown}
      />

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-[var(--z-dropdown)] mt-1 w-full max-h-[360px] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] shadow-[var(--shadow-md)] py-1"
        >
          {matches.length === 0 ? (
            <li className="px-3 py-2 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
              {t("pharmacy.counter.noMatches", { query })}
            </li>
          ) : (
            matches.map((item, idx) => {
              const out = item.stockQty <= 0;
              const dead = isExpired(item);
              const blocked = purpose === "sale" && (out || dead);
              return (
                <li
                  key={item.id}
                  id={`${listId}-${item.id}`}
                  role="option"
                  aria-selected={idx === active}
                  aria-disabled={blocked || undefined}
                  className={cn(
                    "flex items-center justify-between gap-3 px-3 py-2 cursor-pointer",
                    idx === active && "bg-[var(--color-primary-subtle)]",
                    blocked && "opacity-60 cursor-not-allowed",
                  )}
                  onMouseEnter={() => setActive(idx)}
                  onMouseDown={(e) => {
                    // Prevent input blur from closing the list before the click.
                    e.preventDefault();
                    if (blurTimer.current) window.clearTimeout(blurTimer.current);
                    choose(item);
                  }}
                >
                  <div className="min-w-0">
                    <div className="font-[var(--fw-medium)] text-[var(--color-text)] text-[length:var(--font-size-sm)]">
                      {item.genericName}
                    </div>
                    <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                      {item.brandName}
                      {item.manufacturer && ` · ${item.manufacturer}`}
                    </div>
                    <BatchExpiry batchNo={item.batchNo} expiryDate={item.expiryDate} />
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text)]">
                      {formatINRExact(item.unitPrice)}
                      <span className="text-[var(--color-text-muted)]">/{item.unit}</span>
                    </div>
                    <div
                      className={cn(
                        "text-[length:var(--font-size-xs)] tabular-nums",
                        blocked
                          ? "text-[var(--color-danger)]"
                          : "text-[var(--color-text-muted)]",
                      )}
                    >
                      {dead
                        ? t("pharmacy.counter.expiredBlocked")
                        : out
                          ? t("pharmacy.counter.outOfStock")
                          : t("pharmacy.counter.inStock", {
                              qty: item.stockQty,
                              unit: item.unit,
                            })}
                    </div>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
