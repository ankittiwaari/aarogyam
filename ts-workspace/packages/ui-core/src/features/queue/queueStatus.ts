// Queue token status + priority: ordering rule, token formatting, and the
// presentation meta (icon + colour + label, never colour alone — §6/§10).
// Colours come from tokens only.

import {
  Accessibility,
  CheckCircle2,
  Clock,
  Megaphone,
  Minus,
  Siren,
  UserX,
  type LucideIcon,
} from "lucide-react";
import type { QueueEntry, QueuePriority, QueueStatus } from "./types";

export const QUEUE_PRIORITIES = ["normal", "senior", "emergency"] as const;

// Lower rank is called first. Priority outranks token number, so an emergency
// or senior token jumps ahead of earlier normal tokens.
const PRIORITY_RANK: Record<QueuePriority, number> = {
  emergency: 0,
  senior: 1,
  normal: 2,
};

export function byQueueOrder(a: QueueEntry, b: QueueEntry): number {
  const r = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  return r !== 0 ? r : a.tokenNumber - b.tokenNumber;
}

// "A-012" — zone prefix + zero-padded number.
export function formatToken(prefix: string, n: number): string {
  return `${prefix}-${String(n).padStart(3, "0")}`;
}

type Meta = {
  icon: LucideIcon;
  fg: string;
  bg: string;
  labelKey: string;
  solid?: boolean;
};

export const QUEUE_STATUS_META = {
  waiting: {
    icon: Clock,
    fg: "var(--color-pending)",
    bg: "var(--color-info-subtle)",
    labelKey: "queue.status.waiting",
  },
  serving: {
    icon: Megaphone,
    fg: "var(--color-on-primary)",
    bg: "var(--color-primary)",
    labelKey: "queue.status.serving",
    solid: true,
  },
  completed: {
    icon: CheckCircle2,
    fg: "var(--color-stable)",
    bg: "var(--color-success-subtle)",
    labelKey: "queue.status.completed",
  },
  skipped: {
    icon: UserX,
    fg: "var(--color-caution)",
    bg: "var(--color-warning-subtle)",
    labelKey: "queue.status.skipped",
  },
} as const satisfies Record<QueueStatus, Meta>;

export const QUEUE_PRIORITY_META = {
  normal: {
    icon: Minus,
    fg: "var(--color-neutral)",
    bg: "var(--color-surface-2)",
    labelKey: "queue.priority.normal",
  },
  senior: {
    icon: Accessibility,
    fg: "var(--color-caution)",
    bg: "var(--color-warning-subtle)",
    labelKey: "queue.priority.senior",
  },
  emergency: {
    icon: Siren,
    fg: "var(--color-critical)",
    bg: "var(--color-danger-subtle)",
    labelKey: "queue.priority.emergency",
  },
} as const satisfies Record<QueuePriority, Meta>;
