import { useTranslation } from "react-i18next";
import { StatusPill, type StatusKind } from "../../components/ui/StatusPill";
import type {
  OrderPriority,
  OrderStatus,
  PrescriptionStatus,
  ProblemStatus,
} from "./types";

const ORDER_STATUS_KIND: Record<OrderStatus, StatusKind> = {
  active: "pending",
  in_progress: "pending",
  completed: "stable",
  cancelled: "neutral",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useTranslation();
  return (
    <StatusPill kind={ORDER_STATUS_KIND[status]} label={t(`emr.orders.status.${status}`)} />
  );
}

const PRIORITY_KIND: Record<OrderPriority, StatusKind> = {
  routine: "neutral",
  urgent: "caution",
  stat: "critical",
};

export function OrderPriorityBadge({ priority }: { priority: OrderPriority }) {
  const { t } = useTranslation();
  // Routine priority is the unremarkable default — don't badge it.
  if (priority === "routine") return null;
  return (
    <StatusPill
      kind={PRIORITY_KIND[priority]}
      label={t(`emr.orders.priority.${priority}`)}
    />
  );
}

const PROBLEM_STATUS_KIND: Record<ProblemStatus, StatusKind> = {
  active: "caution",
  chronic: "neutral",
  resolved: "stable",
};

export function ProblemStatusBadge({ status }: { status: ProblemStatus }) {
  const { t } = useTranslation();
  return (
    <StatusPill
      kind={PROBLEM_STATUS_KIND[status]}
      label={t(`emr.problems.status.${status}`)}
    />
  );
}

const RX_STATUS_KIND: Record<PrescriptionStatus, StatusKind> = {
  active: "stable",
  stopped: "neutral",
  completed: "neutral",
};

export function PrescriptionStatusBadge({
  status,
}: {
  status: PrescriptionStatus;
}) {
  const { t } = useTranslation();
  return (
    <StatusPill
      kind={RX_STATUS_KIND[status]}
      label={t(`emr.rx.status.${status}`)}
    />
  );
}
