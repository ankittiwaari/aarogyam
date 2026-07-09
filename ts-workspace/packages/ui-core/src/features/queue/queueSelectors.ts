// Pure read helpers over the flat entry list, shared by every queue view so all
// three resolve the same "who's serving / who's next" from one source of truth.

import { byQueueOrder } from "./queueStatus";
import type { QueueEntry } from "./types";

export function servingFor(
  entries: QueueEntry[],
  counterId: string,
): QueueEntry | undefined {
  return entries.find(
    (e) => e.counterId === counterId && e.status === "serving",
  );
}

// Waiting tokens for a counter in calling order (priority, then token number).
export function waitingFor(
  entries: QueueEntry[],
  counterId: string,
): QueueEntry[] {
  return entries
    .filter((e) => e.counterId === counterId && e.status === "waiting")
    .sort(byQueueOrder);
}

export function nextUpFor(
  entries: QueueEntry[],
  counterId: string,
): QueueEntry | undefined {
  return waitingFor(entries, counterId)[0];
}

export function countsFor(entries: QueueEntry[], counterId: string) {
  let completed = 0;
  let skipped = 0;
  let waiting = 0;
  for (const e of entries) {
    if (e.counterId !== counterId) continue;
    if (e.status === "completed") completed += 1;
    else if (e.status === "skipped") skipped += 1;
    else if (e.status === "waiting") waiting += 1;
  }
  return { completed, skipped, waiting };
}
