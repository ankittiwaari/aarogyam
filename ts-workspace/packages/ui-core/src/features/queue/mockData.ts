// Mock state for the queue manager. Counters reuse the scheduler's doctors so
// the two modules stay consistent. Replace the factories with TanStack Query
// hooks (fed by patient check-ins) once the queue API exists; the shapes are the
// consumer contract.

import type { Counter, QueueEntry } from "./types";

export function makeMockCounters(): Counter[] {
  return [
    {
      id: "ctr_1",
      room: "Room 1",
      tokenPrefix: "A",
      doctorId: "doc_gm_1",
      doctorName: "Dr. Priya Iyer",
      department: "general_medicine",
      status: "open",
      recalls: 1,
    },
    {
      id: "ctr_2",
      room: "Room 2",
      tokenPrefix: "B",
      doctorId: "doc_or_1",
      doctorName: "Dr. Rohan Mehta",
      department: "orthopaedics",
      status: "open",
      recalls: 0,
    },
    {
      id: "ctr_3",
      room: "Room 3",
      tokenPrefix: "C",
      doctorId: "doc_ca_1",
      doctorName: "Dr. Sundar Krishnan",
      department: "cardiology",
      status: "open",
      recalls: 0,
    },
    {
      id: "ctr_4",
      room: "Room 4",
      tokenPrefix: "D",
      doctorId: "doc_pd_1",
      doctorName: "Dr. Aditi Rao",
      department: "paediatrics",
      status: "paused",
      recalls: 0,
    },
    {
      id: "ctr_5",
      room: "Room 5",
      tokenPrefix: "E",
      doctorId: "doc_og_1",
      doctorName: "Dr. Nandita Sharma",
      department: "obgyn",
      status: "open",
      recalls: 0,
    },
  ];
}

type Seed = Omit<QueueEntry, "id">;

const SEEDS: Seed[] = [
  // ── Counter 1 (A) — Dr. Priya Iyer ──
  { counterId: "ctr_1", tokenNumber: 9, patientName: "Mohan Das", patientMrn: "100210", priority: "normal", status: "skipped", arrivalTime: "09:10" },
  { counterId: "ctr_1", tokenNumber: 10, patientName: "Gopal Rao", patientMrn: "100218", priority: "normal", status: "completed", arrivalTime: "09:20" },
  { counterId: "ctr_1", tokenNumber: 11, patientName: "Imran Khan", patientMrn: "100225", priority: "normal", status: "completed", arrivalTime: "09:30" },
  { counterId: "ctr_1", tokenNumber: 12, patientName: "Ramesh Nair", patientMrn: "100231", priority: "normal", status: "serving", arrivalTime: "09:40" },
  { counterId: "ctr_1", tokenNumber: 13, patientName: "Sunita Devi", patientMrn: null, priority: "normal", status: "waiting", arrivalTime: "09:55" },
  { counterId: "ctr_1", tokenNumber: 14, patientName: "Lata Menon", patientMrn: "100244", priority: "senior", status: "waiting", arrivalTime: "10:02" },
  { counterId: "ctr_1", tokenNumber: 15, patientName: "Arjun Pillai", patientMrn: "100255", priority: "normal", status: "waiting", arrivalTime: "10:05" },
  { counterId: "ctr_1", tokenNumber: 16, patientName: "Kavya Rao", patientMrn: null, priority: "normal", status: "waiting", arrivalTime: "10:10" },

  // ── Counter 2 (B) — Dr. Rohan Mehta ──
  { counterId: "ctr_2", tokenNumber: 4, patientName: "Deepak Joshi", patientMrn: "100330", priority: "normal", status: "completed", arrivalTime: "09:25" },
  { counterId: "ctr_2", tokenNumber: 5, patientName: "Ritu Singh", patientMrn: "100333", priority: "normal", status: "serving", arrivalTime: "09:50" },
  { counterId: "ctr_2", tokenNumber: 6, patientName: "Aakash Verma", patientMrn: null, priority: "normal", status: "waiting", arrivalTime: "10:00" },
  { counterId: "ctr_2", tokenNumber: 7, patientName: "Harpreet Kaur", patientMrn: "100338", priority: "senior", status: "waiting", arrivalTime: "10:08" },
  { counterId: "ctr_2", tokenNumber: 8, patientName: "Nisha Patel", patientMrn: "100341", priority: "normal", status: "waiting", arrivalTime: "10:12" },

  // ── Counter 3 (C) — Dr. Sundar Krishnan (emergency jumps the queue) ──
  { counterId: "ctr_3", tokenNumber: 2, patientName: "Mohan Lal", patientMrn: "100360", priority: "normal", status: "completed", arrivalTime: "09:15" },
  { counterId: "ctr_3", tokenNumber: 3, patientName: "Bhavna Shah", patientMrn: null, priority: "normal", status: "serving", arrivalTime: "09:45" },
  { counterId: "ctr_3", tokenNumber: 4, patientName: "Karan Malhotra", patientMrn: "100366", priority: "normal", status: "waiting", arrivalTime: "10:00" },
  { counterId: "ctr_3", tokenNumber: 5, patientName: "Asha Verma", patientMrn: "100362", priority: "emergency", status: "waiting", arrivalTime: "10:03" },
  { counterId: "ctr_3", tokenNumber: 6, patientName: "Suresh Babu", patientMrn: null, priority: "senior", status: "waiting", arrivalTime: "10:06" },

  // ── Counter 4 (D) — Dr. Aditi Rao (paused) ──
  { counterId: "ctr_4", tokenNumber: 1, patientName: "Meena Kumari", patientMrn: "100390", priority: "normal", status: "completed", arrivalTime: "09:20" },
  { counterId: "ctr_4", tokenNumber: 2, patientName: "Baby of Sunita Patil", patientMrn: null, priority: "normal", status: "waiting", arrivalTime: "09:50" },
  { counterId: "ctr_4", tokenNumber: 3, patientName: "Aryan Gupta", patientMrn: "100380", priority: "normal", status: "waiting", arrivalTime: "10:00" },

  // ── Counter 5 (E) — Dr. Nandita Sharma (idle, one waiting) ──
  { counterId: "ctr_5", tokenNumber: 1, patientName: "Radha Nair", patientMrn: "100401", priority: "normal", status: "completed", arrivalTime: "09:30" },
  { counterId: "ctr_5", tokenNumber: 2, patientName: "Geeta Bai", patientMrn: null, priority: "senior", status: "waiting", arrivalTime: "10:05" },
];

export function makeMockQueueEntries(): QueueEntry[] {
  return SEEDS.map((seed, i) => ({ ...seed, id: `q_${i + 1}` }));
}
