import { Ban, FileText, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { EmptyState } from "../../components/ui/EmptyState";
import { Textarea } from "../../components/ui/Textarea";
import { cn } from "../../lib/cn";
import { formatIsoDateTime } from "../../lib/format";
import { OrderPriorityBadge, OrderStatusBadge } from "./badges";
import { ORDER_CATEGORIES, ORDER_CATEGORY_ICON } from "./orderCategory";
import { OrderEntryDrawer } from "./OrderEntryDrawer";
import type { ChartPatient, Order, OrderCategory, OrderStatus } from "./types";

const CANCEL_REASONS = ["error", "duplicate", "clinicalChange", "declined"] as const;
const OPEN_STATUSES: OrderStatus[] = ["active", "in_progress"];

type OrdersTabProps = {
  orders: Order[];
  patient: ChartPatient;
  clinician: string;
  onAdd: (orders: Order[]) => void;
  onCancel: (id: string, reason: string) => void;
  makeId: () => string;
};

export function OrdersTab({
  orders,
  patient,
  clinician,
  onAdd,
  onCancel,
  makeId,
}: OrdersTabProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<"all" | OrderCategory>("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(false);

  const visible = orders
    .filter((o) => filter === "all" || o.category === filter)
    .sort((a, b) => {
      const aOpen = OPEN_STATUSES.includes(a.status);
      const bOpen = OPEN_STATUSES.includes(b.status);
      if (aOpen !== bOpen) return aOpen ? -1 : 1;
      return b.orderedAt.localeCompare(a.orderedAt);
    });

  function startCancel(order: Order) {
    setCancelling(order);
    setReason("");
    setReasonError(false);
  }

  function confirmCancel() {
    if (reason.trim() === "") {
      setReasonError(true);
      return;
    }
    if (cancelling) onCancel(cancelling.id, reason.trim());
    setCancelling(null);
  }

  return (
    <div className="flex flex-col gap-[var(--space-field)]">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div role="group" aria-label={t("emr.orders.filterLabel")} className="flex flex-wrap gap-1.5">
          {(["all", ...ORDER_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={cn(
                "px-3 min-h-[var(--tap-min)] rounded-[var(--radius-md)] border text-[length:var(--font-size-sm)]",
                "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
                "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
                filter === c
                  ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-[var(--fw-medium)]"
                  : "border-[var(--color-border-strong)] text-[var(--color-text)] hover:bg-[var(--color-surface-2)]",
              )}
            >
              {c === "all" ? t("emr.orders.filterAll") : t(`emr.orders.category.${c}`)}
            </button>
          ))}
        </div>
        <Button
          variant="primary"
          leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
          onClick={() => setDrawerOpen(true)}
        >
          {t("emr.orders.new")}
        </Button>
      </div>

      {visible.length === 0 ? (
        <div className="border border-[var(--color-border)] rounded-[var(--radius-lg)]">
          <EmptyState
            icon={<FileText className="w-8 h-8" />}
            title={
              orders.length === 0
                ? t("emr.orders.emptyTitle")
                : t("emr.orders.noMatchTitle")
            }
            description={orders.length === 0 ? t("emr.orders.emptyBody") : undefined}
            action={
              orders.length === 0 ? (
                <Button
                  variant="primary"
                  leadingIcon={<Plus className="w-[var(--icon)] h-[var(--icon)]" />}
                  onClick={() => setDrawerOpen(true)}
                >
                  {t("emr.orders.new")}
                </Button>
              ) : (
                <Button variant="ghost" onClick={() => setFilter("all")}>
                  {t("emr.orders.clearFilter")}
                </Button>
              )
            }
          />
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((o) => {
            const Icon = ORDER_CATEGORY_ICON[o.category];
            const cancelled = o.status === "cancelled";
            const open = OPEN_STATUSES.includes(o.status);
            return (
              <li
                key={o.id}
                className={cn(
                  "rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3",
                  "flex items-start justify-between gap-3",
                  cancelled && "opacity-70",
                )}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] shrink-0">
                    <Icon className="w-4 h-4" aria-label={t(`emr.orders.category.${o.category}`)} />
                  </span>
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          "font-[var(--fw-medium)] text-[length:var(--font-size-sm)] text-[var(--color-text)]",
                          cancelled && "line-through",
                        )}
                      >
                        {o.name}
                      </span>
                      <OrderPriorityBadge priority={o.priority} />
                      <OrderStatusBadge status={o.status} />
                    </span>
                    {o.instructions && (
                      <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
                        {o.instructions}
                      </span>
                    )}
                    <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)] tabular-nums">
                      {t("emr.orders.orderedBy", {
                        by: o.orderedBy,
                        time: formatIsoDateTime(o.orderedAt),
                      })}
                    </span>
                    {cancelled && o.cancelReason && (
                      <span className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]">
                        {t("emr.orders.cancelledReason", { reason: o.cancelReason })}
                      </span>
                    )}
                  </div>
                </div>
                {open && (
                  <Button
                    size="sm"
                    variant="ghost"
                    leadingIcon={<Ban className="w-[var(--icon)] h-[var(--icon)]" />}
                    onClick={() => startCancel(o)}
                    className="shrink-0 text-[var(--color-danger)]"
                  >
                    {t("emr.orders.cancel")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {drawerOpen && (
        <OrderEntryDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          patient={patient}
          clinician={clinician}
          onAdd={onAdd}
          makeId={makeId}
        />
      )}

      {/* Cancelling an order is destructive — confirm with the order + a reason. */}
      <Dialog
        open={cancelling !== null}
        onOpenChange={(o) => !o && setCancelling(null)}
        title={t("emr.orders.cancelTitle")}
        size="sm"
        dismissable={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelling(null)}>
              {t("emr.orders.keepOrder")}
            </Button>
            <Button variant="danger" onClick={confirmCancel}>
              {t("emr.orders.cancelConfirm")}
            </Button>
          </>
        }
      >
        <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)] mb-3">
          {t("emr.orders.cancelBody", {
            name: cancelling?.name ?? "",
            patient: patient.name,
            uhid: patient.uhid,
          })}
        </p>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cancel-reason"
            className="text-[length:var(--font-size-sm)] font-[var(--fw-medium)] text-[var(--color-text)]"
          >
            {t("emr.orders.reasonLabel")}
            <span aria-hidden className="ml-1 text-[var(--color-danger)]">*</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {CANCEL_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setReason(t(`emr.orders.reasons.${r}`));
                  setReasonError(false);
                }}
                className="px-2 py-1 rounded-[var(--radius-full)] border border-[var(--color-border-strong)] text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
              >
                {t(`emr.orders.reasons.${r}`)}
              </button>
            ))}
          </div>
          <Textarea
            id="cancel-reason"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (reasonError) setReasonError(false);
            }}
            aria-invalid={reasonError || undefined}
            placeholder={t("emr.orders.reasonPlaceholder")}
          />
          {reasonError && (
            <p role="alert" className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]">
              {t("emr.orders.reasonRequired")}
            </p>
          )}
        </div>
      </Dialog>
    </div>
  );
}
