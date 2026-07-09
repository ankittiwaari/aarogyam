import { ArrowLeftRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Dialog } from "../../../components/ui/Dialog";
import { formatINRExact } from "../../../lib/format";
import { BatchExpiry } from "../BatchExpiry";
import { isExpired, isLowStock } from "../stockStatus";
import type { InventoryItem, PrescriptionItem } from "../types";
import { DrugSearchCombobox } from "./DrugSearchCombobox";

type SubstitutionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The prescribed line being substituted. */
  item: PrescriptionItem | null;
  inventory: InventoryItem[];
  onSubstitute: (replacement: InventoryItem) => void;
};

// Substitution is a clinical decision — keep the prescribed drug visible the whole
// time, and offer same-generic alternatives first so the pharmacist swaps brand
// (not molecule) by default.
export function SubstitutionDialog({
  open,
  onOpenChange,
  item,
  inventory,
  onSubstitute,
}: SubstitutionDialogProps) {
  const { t } = useTranslation();
  if (!item) return null;

  const prescribedGeneric = item.name.split(/\s+\d/)[0]?.toLowerCase() ?? "";
  const sameGeneric = inventory.filter(
    (inv) =>
      inv.id !== item.drugId &&
      inv.stockQty > 0 &&
      !isExpired(inv) &&
      inv.genericName.toLowerCase().startsWith(prescribedGeneric),
  );

  function pick(replacement: InventoryItem) {
    onSubstitute(replacement);
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("pharmacy.substitute.title")}
      description={t("pharmacy.substitute.subtitle")}
    >
      <div className="flex flex-col gap-4">
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2">
          <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
            {t("pharmacy.substitute.prescribed")}
          </div>
          <div className="font-[var(--fw-semibold)] text-[var(--color-text)]">
            {item.substitutedFrom ?? item.name}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="block font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]">
            {t("pharmacy.substitute.findReplacement")}
          </label>
          <DrugSearchCombobox
            items={inventory}
            excludeIds={[item.drugId]}
            onSelect={pick}
            placeholder={t("pharmacy.substitute.searchPlaceholder")}
            autoFocus
          />
        </div>

        {sameGeneric.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="text-[length:var(--font-size-xs)] font-[var(--fw-medium)] text-[var(--color-text-secondary)] uppercase tracking-wide">
              {t("pharmacy.substitute.sameGeneric")}
            </div>
            <ul className="flex flex-col gap-1.5">
              {sameGeneric.map((inv) => (
                <li key={inv.id}>
                  <button
                    type="button"
                    onClick={() => pick(inv)}
                    className="w-full flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-left transition-colors duration-[var(--motion-fast)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
                  >
                    <div className="min-w-0">
                      <div className="font-[var(--fw-medium)] text-[var(--color-text)]">
                        {inv.genericName}
                      </div>
                      <div className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                        {inv.brandName}
                        {inv.manufacturer && ` · ${inv.manufacturer}`}
                        {isLowStock(inv) && ` · ${t("pharmacy.stock.low")}`}
                      </div>
                      <BatchExpiry batchNo={inv.batchNo} expiryDate={inv.expiryDate} />
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text)]">
                        {formatINRExact(inv.unitPrice)}
                        <span className="text-[var(--color-text-muted)]">/{inv.unit}</span>
                      </span>
                      <ArrowLeftRight className="w-[var(--icon)] h-[var(--icon)] text-[var(--color-primary)]" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Dialog>
  );
}
