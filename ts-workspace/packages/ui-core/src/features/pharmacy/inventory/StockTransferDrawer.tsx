import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Label } from "../../../components/ui/Label";
import { RadioGroup } from "../../../components/ui/RadioGroup";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { Drawer } from "../../../components/ui/Drawer";
import { STORES } from "../types";
import { usePharmacyStore } from "../usePharmacyStore";

type Mode = "transfer" | "adjust";
type Direction = "increase" | "decrease";

const REASON_KEY = {
  breakage: "pharmacy.transfer.reason.breakage",
  expiry: "pharmacy.transfer.reason.expiry",
  countMismatch: "pharmacy.transfer.reason.countMismatch",
  loss: "pharmacy.transfer.reason.loss",
  other: "pharmacy.transfer.reason.other",
} as const;

type AdjustReason = keyof typeof REASON_KEY;
const ADJUST_REASONS = Object.keys(REASON_KEY) as AdjustReason[];

type StockTransferDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: (message: string) => void;
};

export function StockTransferDrawer({ open, onOpenChange, onComplete }: StockTransferDrawerProps) {
  const { t } = useTranslation();
  const { inventory, transferStock, adjustStock } = usePharmacyStore();

  const [mode, setMode] = useState<Mode>("transfer");
  const [itemId, setItemId] = useState("");
  const [toStore, setToStore] = useState("");
  const [direction, setDirection] = useState<Direction>("decrease");
  const [qty, setQty] = useState("");
  const [reasonCode, setReasonCode] = useState<AdjustReason | "">("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const item = inventory.find((i) => i.id === itemId);
  const qtyNum = Number.parseInt(qty, 10);

  function reset() {
    setMode("transfer");
    setItemId("");
    setToStore("");
    setDirection("decrease");
    setQty("");
    setReasonCode("");
    setNote("");
    setErrors({});
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!itemId) next.itemId = t("pharmacy.transfer.errItem");
    if (Number.isNaN(qtyNum) || qtyNum < 1) next.qty = t("pharmacy.transfer.errQty");

    if (mode === "transfer") {
      if (!toStore) next.toStore = t("pharmacy.transfer.errStore");
      else if (item && toStore === item.store) next.toStore = t("pharmacy.transfer.errSameStore");
      if (item && qtyNum > item.stockQty) next.qty = t("pharmacy.transfer.errExceeds", { qty: item.stockQty });
    } else {
      if (!reasonCode) next.reason = t("pharmacy.transfer.errReason");
      if (direction === "decrease" && item && qtyNum > item.stockQty) {
        next.qty = t("pharmacy.transfer.errExceeds", { qty: item.stockQty });
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function submit() {
    if (!validate() || !item) return;
    if (mode === "transfer") {
      const reason = note.trim() || t("pharmacy.transfer.defaultTransferReason", { store: toStore });
      transferStock(item.id, toStore, qtyNum, reason);
      onComplete(
        t("pharmacy.transfer.doneTransfer", {
          qty: qtyNum,
          unit: item.unit,
          name: item.genericName,
          store: toStore,
        }),
      );
    } else {
      const delta = direction === "increase" ? qtyNum : -qtyNum;
      const label = reasonCode ? t(REASON_KEY[reasonCode]) : "";
      const reason = note.trim() ? `${label}: ${note.trim()}` : label;
      adjustStock(item.id, delta, reason);
      onComplete(
        t("pharmacy.transfer.doneAdjust", {
          sign: delta > 0 ? "+" : "−",
          qty: Math.abs(delta),
          unit: item.unit,
          name: item.genericName,
        }),
      );
    }
    reset();
    onOpenChange(false);
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
      size="md"
      title={t("pharmacy.transfer.title")}
      description={t("pharmacy.transfer.subtitle")}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button variant="primary" onClick={submit}>
            {mode === "transfer"
              ? t("pharmacy.transfer.submitTransfer")
              : t("pharmacy.transfer.submitAdjust")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-[var(--space-field)]">
        <RadioGroup<Mode>
          name="transfer-mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "transfer", label: t("pharmacy.transfer.modeTransfer") },
            { value: "adjust", label: t("pharmacy.transfer.modeAdjust") },
          ]}
        />

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="transfer-item" required>
            {t("pharmacy.transfer.item")}
          </Label>
          <Select
            id="transfer-item"
            value={itemId}
            aria-invalid={!!errors.itemId}
            onChange={(e) => setItemId(e.target.value)}
          >
            <option value="">{t("pharmacy.transfer.selectItem")}</option>
            {inventory.map((i) => (
              <option key={i.id} value={i.id}>
                {i.genericName} ({i.brandName}) · {i.batchNo} · {i.stockQty} {i.unit}
              </option>
            ))}
          </Select>
          {errors.itemId && <FieldError>{errors.itemId}</FieldError>}
          {item && (
            <p className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
              {t("pharmacy.transfer.available", {
                qty: item.stockQty,
                unit: item.unit,
                store: item.store,
              })}
            </p>
          )}
        </div>

        {mode === "transfer" ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="transfer-to" required>
              {t("pharmacy.transfer.toStore")}
            </Label>
            <Select
              id="transfer-to"
              value={toStore}
              aria-invalid={!!errors.toStore}
              onChange={(e) => setToStore(e.target.value)}
            >
              <option value="">{t("pharmacy.transfer.selectStore")}</option>
              {STORES.filter((s) => s !== item?.store).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
            {errors.toStore && <FieldError>{errors.toStore}</FieldError>}
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <Label>{t("pharmacy.transfer.direction")}</Label>
            <RadioGroup<Direction>
              name="adjust-direction"
              value={direction}
              onChange={setDirection}
              options={[
                { value: "decrease", label: t("pharmacy.transfer.decrease") },
                { value: "increase", label: t("pharmacy.transfer.increase") },
              ]}
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5 max-w-[160px]">
          <Label htmlFor="transfer-qty" required>
            {t("pharmacy.transfer.qty")}
          </Label>
          <Input
            id="transfer-qty"
            type="number"
            inputMode="numeric"
            min={1}
            value={qty}
            aria-invalid={!!errors.qty}
            placeholder="0"
            trailingSlot={
              item && (
                <span className="pr-2 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                  {item.unit}
                </span>
              )
            }
            onChange={(e) => setQty(e.target.value)}
          />
          {errors.qty && <FieldError>{errors.qty}</FieldError>}
        </div>

        {mode === "adjust" && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="adjust-reason" required>
              {t("pharmacy.transfer.reasonLabel")}
            </Label>
            <Select
              id="adjust-reason"
              value={reasonCode}
              aria-invalid={!!errors.reason}
              onChange={(e) => setReasonCode(e.target.value as AdjustReason | "")}
            >
              <option value="">{t("pharmacy.transfer.selectReason")}</option>
              {ADJUST_REASONS.map((r) => (
                <option key={r} value={r}>
                  {t(REASON_KEY[r])}
                </option>
              ))}
            </Select>
            {errors.reason && <FieldError>{errors.reason}</FieldError>}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="transfer-note">{t("pharmacy.transfer.note")}</Label>
          <Textarea
            id="transfer-note"
            value={note}
            placeholder={t("pharmacy.transfer.notePlaceholder")}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>
    </Drawer>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]">
      {children}
    </p>
  );
}
