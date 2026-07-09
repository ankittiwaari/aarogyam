import { Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { formatTimeShort } from "../../lib/format";
import { CounterConsoleCard } from "./CounterConsoleCard";
import { countsFor, servingFor, waitingFor } from "./queueSelectors";
import { useCurrentTime } from "./useCurrentTime";
import type { QueueManager } from "./useQueueManager";

// Front-desk calling console: one control card per counter, in `compact`
// density for maximum information throughput at the desk.
export function CallingConsole({ queue }: { queue: QueueManager }) {
  const { t } = useTranslation();
  const now = useCurrentTime();
  const { counters, entries } = queue;

  const totalWaiting = entries.filter((e) => e.status === "waiting").length;
  const totalServing = entries.filter((e) => e.status === "serving").length;

  return (
    <DensityProvider density="compact">
      <div className="flex flex-col gap-[var(--space-section)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text-secondary)]">
            {t("queue.console.summary", {
              waiting: totalWaiting,
              serving: totalServing,
            })}
          </p>
          <span className="inline-flex items-center gap-2 text-[var(--color-text)]">
            <Clock
              aria-hidden
              className="h-[var(--icon)] w-[var(--icon)] text-[var(--color-text-muted)]"
            />
            <span className="font-[var(--fw-semibold)] tabular-nums">
              {formatTimeShort(now)}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {counters.map((counter) => (
            <CounterConsoleCard
              key={counter.id}
              counter={counter}
              serving={servingFor(entries, counter.id)}
              waiting={waitingFor(entries, counter.id)}
              counts={countsFor(entries, counter.id)}
              onCallNext={() => queue.callNext(counter.id)}
              onRecall={() => queue.recall(counter.id)}
              onSkip={() => queue.skipCurrent(counter.id)}
              onTogglePause={() => queue.togglePause(counter.id)}
              onSetPriority={queue.setPriority}
            />
          ))}
        </div>
      </div>
    </DensityProvider>
  );
}
