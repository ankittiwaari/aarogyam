import { useState } from "react";
import { makeMockCounters, makeMockQueueEntries } from "./mockData";
import { byQueueOrder } from "./queueStatus";
import type { QueuePriority } from "./types";

// Single source of truth for the queue. The three views (console, doctor widget,
// public display) all render from this state and call the same actions, so a
// call/skip from any surface is reflected everywhere.
export function useQueueManager() {
  const [counters, setCounters] = useState(makeMockCounters);
  const [entries, setEntries] = useState(makeMockQueueEntries);

  // Close out the current token (completed or skipped) and promote the next
  // waiting token (by priority, then number) to serving.
  function advance(counterId: string, currentTo: "completed" | "skipped") {
    setEntries((prev) => {
      const serving = prev.find(
        (e) => e.counterId === counterId && e.status === "serving",
      );
      // Skipping is only meaningful when someone is being served.
      if (currentTo === "skipped" && !serving) return prev;

      const next = prev
        .filter((e) => e.counterId === counterId && e.status === "waiting")
        .sort(byQueueOrder)[0];

      return prev.map((e) => {
        if (serving && e.id === serving.id) return { ...e, status: currentTo };
        if (next && e.id === next.id)
          return { ...e, status: "serving" as const };
        return e;
      });
    });
  }

  function callNext(counterId: string) {
    advance(counterId, "completed");
  }

  function skipCurrent(counterId: string) {
    advance(counterId, "skipped");
  }

  // Re-announce the current token (no state change beyond the recall counter).
  function recall(counterId: string) {
    setCounters((prev) =>
      prev.map((c) =>
        c.id === counterId ? { ...c, recalls: c.recalls + 1 } : c,
      ),
    );
  }

  function togglePause(counterId: string) {
    setCounters((prev) =>
      prev.map((c) =>
        c.id === counterId
          ? { ...c, status: c.status === "open" ? "paused" : "open" }
          : c,
      ),
    );
  }

  // Priority override — re-sorts the waiting list immediately.
  function setPriority(entryId: string, priority: QueuePriority) {
    setEntries((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, priority } : e)),
    );
  }

  return {
    counters,
    entries,
    callNext,
    skipCurrent,
    recall,
    togglePause,
    setPriority,
  };
}

export type QueueManager = ReturnType<typeof useQueueManager>;
