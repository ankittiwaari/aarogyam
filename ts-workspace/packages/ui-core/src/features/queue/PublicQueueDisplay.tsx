import { useTranslation } from "react-i18next";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { StatusPill } from "../../components/ui/StatusPill";
import { formatIndianDate, formatTimeShort } from "../../lib/format";
import { QueueToken } from "./QueueToken";
import { nextUpFor, servingFor } from "./queueSelectors";
import { formatToken } from "./queueStatus";
import { useCurrentTime } from "./useCurrentTime";
import type { QueueManager } from "./useQueueManager";

// Public/waiting-area display: read-only, glanceable from a distance in
// `spacious` density. Shows token → room → doctor only; patient names are PII
// and never shown on a public screen.
export function PublicQueueDisplay({ queue }: { queue: QueueManager }) {
  const { t } = useTranslation();
  const now = useCurrentTime();
  const { counters, entries } = queue;

  // "Up next" across every open counter — the next token at each room.
  const upNext = counters
    .filter((c) => c.status === "open")
    .map((c) => {
      const next = nextUpFor(entries, c.id);
      return next ? { counter: c, entry: next } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x != null);

  // Spoken announcement of the live tokens; re-announced when the set changes.
  const announce = counters
    .map((c) => {
      const serving = servingFor(entries, c.id);
      return serving
        ? t("queue.display.announce", {
            token: formatToken(c.tokenPrefix, serving.tokenNumber),
            room: c.room,
          })
        : null;
    })
    .filter(Boolean)
    .join(". ");

  return (
    <DensityProvider density="spacious">
      <div className="flex flex-col gap-6 rounded-[var(--radius-lg)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface)] p-6">
        <header className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--color-border)] pb-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-3xl font-[var(--fw-semibold)] text-[var(--color-text)]">
              {t("queue.display.title")}
            </h2>
            <p className="text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
              {t("app.branch")}
            </p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-[var(--fw-semibold)] tabular-nums text-[var(--color-text)]">
              {formatTimeShort(now)}
            </div>
            <div className="text-[length:var(--font-size-sm)] tabular-nums text-[var(--color-text-muted)]">
              {formatIndianDate(now)}
            </div>
          </div>
        </header>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {counters.map((counter) => {
            const serving = servingFor(entries, counter.id);
            const paused = counter.status === "paused";
            return (
              <li
                key={counter.id}
                className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-2xl font-[var(--fw-semibold)] text-[var(--color-text)]">
                    {counter.room}
                  </span>
                  {paused && (
                    <StatusPill
                      kind="caution"
                      label={t("queue.counter.paused")}
                    />
                  )}
                </div>

                {serving && !paused ? (
                  <QueueToken
                    value={formatToken(counter.tokenPrefix, serving.tokenNumber)}
                    size="xl"
                    tone="serving"
                    className="self-start"
                  />
                ) : (
                  <span className="py-3 text-xl text-[var(--color-text-muted)]">
                    {paused
                      ? t("queue.display.paused")
                      : t("queue.display.noService")}
                  </span>
                )}

                <span className="text-[length:var(--font-size-body)] text-[var(--color-text-secondary)]">
                  {counter.doctorName} ·{" "}
                  {t(`registration.options.department.${counter.department}`)}
                </span>
              </li>
            );
          })}
        </ul>

        {upNext.length > 0 && (
          <section className="flex flex-col gap-3 border-t border-[var(--color-border)] pt-4">
            <h3 className="text-xl font-[var(--fw-semibold)] text-[var(--color-text-secondary)]">
              {t("queue.display.upNext")}
            </h3>
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {upNext.map(({ counter, entry }) => (
                <li key={counter.id} className="flex items-center gap-2">
                  <QueueToken
                    value={formatToken(counter.tokenPrefix, entry.tokenNumber)}
                    size="md"
                    tone="waiting"
                  />
                  <span className="text-[length:var(--font-size-body)] text-[var(--color-text-muted)]">
                    {counter.room}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="sr-only" role="status" aria-live="polite">
          {announce}
        </p>
      </div>
    </DensityProvider>
  );
}
