import type { Department } from "../../lib/clinic";

// Queue priority for an OPD token. `senior` and `emergency` jump ahead of
// `normal` in the calling order (priority override).
export type QueuePriority = "normal" | "senior" | "emergency";

// Lifecycle of a token within one counter's queue.
export type QueueStatus = "waiting" | "serving" | "completed" | "skipped";

export type CounterStatus = "open" | "paused";

export type QueueEntry = {
  id: string;
  counterId: string;
  tokenNumber: number; // numeric; displayed with the counter's prefix as "A-012"
  patientName: string;
  patientMrn: string | null;
  priority: QueuePriority;
  status: QueueStatus;
  arrivalTime: string; // "HH:mm" — when the patient checked in
};

// A serving point — a consultation room tied to a doctor. `tokenPrefix` is the
// zone letter shown on tokens/displays; `recalls` counts re-announcements of the
// current token.
export type Counter = {
  id: string;
  room: string;
  tokenPrefix: string;
  doctorId: string;
  doctorName: string;
  department: Department;
  status: CounterStatus;
  recalls: number;
};
