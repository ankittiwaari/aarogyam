import { Megaphone, Pause, Play, Repeat, SkipForward } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { StatusPill } from "../../components/ui/StatusPill";
import { PriorityBadge } from "./PriorityBadge";
import { PrioritySelect } from "./PrioritySelect";
import { QueueToken } from "./QueueToken";
import { formatToken } from "./queueStatus";
import type { Counter, QueueEntry, QueuePriority } from "./types";

const VISIBLE_WAITING = 4;

type CounterConsoleCardProps = {
  counter: Counter;
  serving: QueueEntry | undefined;
  waiting: QueueEntry[];
  counts: { completed: number; skipped: number; waiting: number };
  onCallNext: () => void;
  onRecall: () => void;
  onSkip: () => void;
  onTogglePause: () => void;
  onSetPriority: (entryId: string, priority: QueuePriority) => void;
};

export function CounterConsoleCard({
  counter,
  serving,
  waiting,
  counts,
  onCallNext,
  onRecall,
  onSkip,
  onTogglePause,
  onSetPriority,
}: CounterConsoleCardProps) {
  const { t } = useTranslation();
  const isOpen = counter.status === "open";
  const canCallNext = isOpen && (serving != null || waiting.length > 0);
  const shownWaiting = waiting.slice(0, VISIBLE_WAITING);
  const overflow = waiting.length - shownWaiting.length;

  return (
    <Card className="flex flex-col gap-3 p-4">
      {/* Counter header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="font-[var(--fw-semibold)] text-[var(--color-text)]">
            {counter.room} ·{" "}
            <span className="tabular-nums">{counter.tokenPrefix}</span>
          </span>
          <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
            {counter.doctorName} ·{" "}
            {t(`registration.options.department.${counter.department}`)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill
            kind={isOpen ? "stable" : "caution"}
            label={t(isOpen ? "queue.counter.open" : "queue.counter.paused")}
          />
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={
              isOpen ? (
                <Pause className="h-[var(--icon)] w-[var(--icon)]" />
              ) : (
                <Play className="h-[var(--icon)] w-[var(--icon)]" />
              )
            }
            onClick={onTogglePause}
          >
            {t(isOpen ? "queue.counter.pause" : "queue.counter.resume")}
          </Button>
        </div>
      </div>

      {/* Now serving */}
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] px-3 py-2"
      >
        {serving ? (
          <>
            <QueueToken
              value={formatToken(counter.tokenPrefix, serving.tokenNumber)}
              size="lg"
              tone="serving"
            />
            <div className="min-w-0 flex-1">
              <span className="block text-[length:var(--font-size-xs)] uppercase tracking-wide text-[var(--color-text-muted)]">
                {t("queue.console.nowServing")}
              </span>
              <span className="block font-[var(--fw-medium)] text-[var(--color-text)] break-words">
                {serving.patientName}
              </span>
            </div>
            <PriorityBadge priority={serving.priority} />
          </>
        ) : (
          <span className="py-2 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
            {t("queue.counter.idle")}
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          leadingIcon={<Megaphone className="h-[var(--icon)] w-[var(--icon)]" />}
          disabled={!canCallNext}
          onClick={onCallNext}
        >
          {t("queue.actions.callNext")}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          leadingIcon={<Repeat className="h-[var(--icon)] w-[var(--icon)]" />}
          disabled={!serving}
          onClick={onRecall}
        >
          {t("queue.actions.recall")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          leadingIcon={<SkipForward className="h-[var(--icon)] w-[var(--icon)]" />}
          disabled={!serving}
          onClick={onSkip}
        >
          {t("queue.actions.skip")}
        </Button>
        {counter.recalls > 0 && (
          <span className="text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-muted)]">
            {t("queue.counter.recalled", { count: counter.recalls })}
          </span>
        )}
      </div>

      {/* Waiting list */}
      <div className="flex flex-col gap-1.5 border-t border-[var(--color-border)] pt-3">
        <span className="text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] uppercase tracking-wide text-[var(--color-text-secondary)]">
          {t("queue.console.waitingHeading", { count: counts.waiting })}
        </span>
        {shownWaiting.length === 0 ? (
          <span className="py-1 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
            {t("queue.console.noWaiting")}
          </span>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {shownWaiting.map((entry) => {
              const token = formatToken(counter.tokenPrefix, entry.tokenNumber);
              return (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center gap-2"
                >
                  <QueueToken value={token} size="sm" tone="waiting" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[length:var(--font-size-sm)] text-[var(--color-text)] break-words">
                      {entry.patientName}
                    </span>
                    <span className="block text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-muted)]">
                      {t("queue.console.arrived", { time: entry.arrivalTime })}
                    </span>
                  </div>
                  <PriorityBadge priority={entry.priority} />
                  <PrioritySelect
                    value={entry.priority}
                    onChange={(p) => onSetPriority(entry.id, p)}
                    ariaLabel={t("queue.console.priorityOverride", { token })}
                    className="w-[136px]"
                  />
                </li>
              );
            })}
          </ul>
        )}
        {overflow > 0 && (
          <span className="text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-muted)]">
            {t("queue.console.more", { count: overflow })}
          </span>
        )}
      </div>

      {/* Tail counts */}
      <div className="flex items-center gap-3 text-[length:var(--font-size-xs)] tabular-nums text-[var(--color-text-muted)]">
        <span>{t("queue.console.seenCount", { count: counts.completed })}</span>
        <span aria-hidden>·</span>
        <span>{t("queue.console.skippedCount", { count: counts.skipped })}</span>
      </div>
    </Card>
  );
}
