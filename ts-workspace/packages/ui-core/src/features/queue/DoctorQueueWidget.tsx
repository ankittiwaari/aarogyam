import { Megaphone, Repeat, SkipForward } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Label } from "../../components/ui/Label";
import { Select } from "../../components/ui/Select";
import { StatusPill } from "../../components/ui/StatusPill";
import { PriorityBadge } from "./PriorityBadge";
import { PrioritySelect } from "./PrioritySelect";
import { QueueToken } from "./QueueToken";
import { countsFor, nextUpFor, servingFor, waitingFor } from "./queueSelectors";
import { formatToken } from "./queueStatus";
import type { QueueManager } from "./useQueueManager";

const VISIBLE_WAITING = 5;

// The doctor's own queue control — a focused single-counter widget in
// `comfortable` density with large, unambiguous call / skip controls.
export function DoctorQueueWidget({ queue }: { queue: QueueManager }) {
  const { t } = useTranslation();
  const { counters, entries } = queue;
  const [counterId, setCounterId] = useState(counters[0].id);

  const counter = counters.find((c) => c.id === counterId) ?? counters[0];
  const serving = servingFor(entries, counter.id);
  const next = nextUpFor(entries, counter.id);
  const waiting = waitingFor(entries, counter.id);
  const counts = countsFor(entries, counter.id);
  const isOpen = counter.status === "open";
  const canCallNext = isOpen && (serving != null || waiting.length > 0);

  return (
    <DensityProvider density="comfortable">
      <div className="flex max-w-[560px] flex-col gap-[var(--space-field)]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="widget-counter">{t("queue.widget.counterLabel")}</Label>
          <Select
            id="widget-counter"
            value={counter.id}
            onChange={(e) => setCounterId(e.target.value)}
          >
            {counters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.room} · {c.doctorName}
              </option>
            ))}
          </Select>
        </div>

        <Card className="flex flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <span className="font-[var(--fw-semibold)] text-[var(--color-text)]">
                {counter.room}
              </span>
              <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                {counter.doctorName} ·{" "}
                {t(`registration.options.department.${counter.department}`)}
              </span>
            </div>
            <StatusPill
              kind={isOpen ? "stable" : "caution"}
              label={t(isOpen ? "queue.counter.open" : "queue.counter.paused")}
            />
          </div>

          {/* Now serving */}
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-4 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] px-4 py-3"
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

          {/* Next up */}
          <div className="flex items-center gap-2 text-[length:var(--font-size-sm)]">
            <span className="text-[var(--color-text-muted)]">
              {t("queue.widget.next")}:
            </span>
            {next ? (
              <>
                <QueueToken
                  value={formatToken(counter.tokenPrefix, next.tokenNumber)}
                  size="sm"
                  tone="waiting"
                />
                <span className="min-w-0 truncate text-[var(--color-text)]">
                  {next.patientName}
                </span>
                <PriorityBadge priority={next.priority} />
              </>
            ) : (
              <span className="text-[var(--color-text-muted)]">
                {t("queue.widget.noNext")}
              </span>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              leadingIcon={<Megaphone className="h-[var(--icon)] w-[var(--icon)]" />}
              disabled={!canCallNext}
              onClick={() => queue.callNext(counter.id)}
              aria-label={t("queue.widget.callNextAria", { room: counter.room })}
            >
              {t("queue.actions.callNext")}
            </Button>
            <Button
              variant="secondary"
              leadingIcon={<Repeat className="h-[var(--icon)] w-[var(--icon)]" />}
              disabled={!serving}
              onClick={() => queue.recall(counter.id)}
            >
              {t("queue.actions.recall")}
            </Button>
            <Button
              variant="ghost"
              leadingIcon={<SkipForward className="h-[var(--icon)] w-[var(--icon)]" />}
              disabled={!serving}
              onClick={() => queue.skipCurrent(counter.id)}
            >
              {t("queue.actions.skip")}
            </Button>
          </div>

          {/* Waiting list with priority override */}
          <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
            <span className="text-[length:var(--font-size-xs)] font-[var(--fw-semibold)] uppercase tracking-wide text-[var(--color-text-secondary)]">
              {t("queue.console.waitingHeading", { count: counts.waiting })}
            </span>
            {waiting.length === 0 ? (
              <span className="text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
                {t("queue.console.noWaiting")}
              </span>
            ) : (
              <ul className="flex flex-col gap-2">
                {waiting.slice(0, VISIBLE_WAITING).map((entry) => {
                  const token = formatToken(
                    counter.tokenPrefix,
                    entry.tokenNumber,
                  );
                  return (
                    <li key={entry.id} className="flex items-center gap-2">
                      <QueueToken value={token} size="sm" tone="waiting" />
                      <span className="min-w-0 flex-1 truncate text-[length:var(--font-size-sm)] text-[var(--color-text)]">
                        {entry.patientName}
                      </span>
                      <PrioritySelect
                        value={entry.priority}
                        onChange={(p) => queue.setPriority(entry.id, p)}
                        ariaLabel={t("queue.console.priorityOverride", { token })}
                        className="w-[148px]"
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Card>
      </div>
    </DensityProvider>
  );
}
