// Mock state for the OPD scheduler. Replace the factories with TanStack Query
// hooks once the scheduling API exists; the shapes are the consumer contract.
// `makeMockAppointments(date)` populates the given clinic day so the board has
// content "today" regardless of when it is run — other days come up all-open,
// which doubles as the empty-day state.

import type { Appointment, DoctorDayOff } from "./types";

type Seed = Omit<Appointment, "id" | "date">;

// Doctors who are partly or fully off today (beyond the clinic-wide lunch).
export function makeMockDoctorDayOffs(): DoctorDayOff[] {
  return [
    // Half day — no afternoon clinic.
    {
      doctorId: "doc_gm_2",
      reason: "half_day",
      slots: ["14:00", "14:30", "15:00", "15:30", "16:00", "16:30"],
    },
    // In theatre all morning.
    {
      doctorId: "doc_or_1",
      reason: "ot",
      slots: ["09:00", "09:30", "10:00", "10:30", "11:00"],
    },
    // Ward rounds first hour.
    { doctorId: "doc_ca_2", reason: "rounds", slots: ["09:00", "09:30"] },
    // Morning clinic only.
    {
      doctorId: "doc_og_2",
      reason: "half_day",
      slots: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"],
    },
    // On leave — entire day.
    {
      doctorId: "doc_pd_2",
      reason: "leave",
      slots: [
        "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
        "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
      ],
    },
  ];
}

const SEEDS: Seed[] = [
  // ── Dr. Priya Iyer (General Medicine) ──
  { doctorId: "doc_gm_1", slot: "09:00", token: 1, patientName: "Ramesh Nair", patientMrn: "100231", patientMobile: "9876501234", visitType: "follow_up", status: "completed", note: null },
  { doctorId: "doc_gm_1", slot: "09:30", token: 2, patientName: "Sunita Devi", patientMrn: null, patientMobile: "9811122233", visitType: "new_patient", status: "completed", note: null },
  { doctorId: "doc_gm_1", slot: "10:00", token: 3, patientName: "Arjun Pillai", patientMrn: "100255", patientMobile: "9700045612", visitType: "follow_up", status: "in_consult", note: null },
  { doctorId: "doc_gm_1", slot: "10:30", token: 4, patientName: "Fatima Sheikh", patientMrn: "100260", patientMobile: "9822233445", visitType: "post_op", status: "arrived", note: "Suture removal" },
  { doctorId: "doc_gm_1", slot: "11:00", token: 5, patientName: "Manoj Kumar", patientMrn: null, patientMobile: "9933344556", visitType: "walk_in", status: "booked", note: null },
  { doctorId: "doc_gm_1", slot: "11:30", token: 6, patientName: "Leela Krishnan", patientMrn: "100277", patientMobile: "9844455667", visitType: "follow_up", status: "booked", note: null },
  { doctorId: "doc_gm_1", slot: "14:00", token: 7, patientName: "Imran Khan", patientMrn: "100288", patientMobile: "9755566778", visitType: "referral", status: "booked", note: "Referred by City Clinic" },
  { doctorId: "doc_gm_1", slot: "15:00", token: 8, patientName: "Pooja Reddy", patientMrn: null, patientMobile: "9866677889", visitType: "new_patient", status: "booked", note: null },

  // ── Dr. Anand Verma (General Medicine) — half day, morning only ──
  { doctorId: "doc_gm_2", slot: "09:30", token: 1, patientName: "Vijay Menon", patientMrn: "100301", patientMobile: "9777788990", visitType: "follow_up", status: "completed", note: null },
  { doctorId: "doc_gm_2", slot: "10:30", token: 2, patientName: "Kavya Rao", patientMrn: null, patientMobile: "9888899001", visitType: "new_patient", status: "arrived", note: null },
  { doctorId: "doc_gm_2", slot: "11:30", token: 3, patientName: "Sanjay Gupta", patientMrn: "100312", patientMobile: "9911100112", visitType: "follow_up", status: "booked", note: null },

  // ── Dr. Rohan Mehta (Orthopaedics) — in theatre all morning ──
  { doctorId: "doc_or_1", slot: "11:30", token: 1, patientName: "Deepak Joshi", patientMrn: "100330", patientMobile: "9822200113", visitType: "post_op", status: "booked", note: "Post-op knee review" },
  { doctorId: "doc_or_1", slot: "14:00", token: 2, patientName: "Ritu Singh", patientMrn: "100333", patientMobile: "9733300114", visitType: "follow_up", status: "booked", note: null },
  { doctorId: "doc_or_1", slot: "15:30", token: 3, patientName: "Aakash Verma", patientMrn: null, patientMobile: "9844400115", visitType: "new_patient", status: "booked", note: null },

  // ── Dr. Kavita Joshi (Orthopaedics) ──
  { doctorId: "doc_or_2", slot: "09:00", token: 1, patientName: "Gopal Das", patientMrn: "100340", patientMobile: "9855500116", visitType: "follow_up", status: "completed", note: null },
  { doctorId: "doc_or_2", slot: "10:00", token: 2, patientName: "Nisha Patel", patientMrn: "100341", patientMobile: "9866600117", visitType: "post_op", status: "in_consult", note: null },
  { doctorId: "doc_or_2", slot: "12:00", token: 3, patientName: "Harpreet Kaur", patientMrn: null, patientMobile: "9877700118", visitType: "new_patient", status: "booked", note: null },

  // ── Dr. Sundar Krishnan (Cardiology) ──
  { doctorId: "doc_ca_1", slot: "09:30", token: 1, patientName: "Mohan Lal", patientMrn: "100360", patientMobile: "9700011220", visitType: "follow_up", status: "completed", note: null },
  { doctorId: "doc_ca_1", slot: "10:30", token: 2, patientName: "Asha Verma", patientMrn: "100362", patientMobile: "9700022331", visitType: "follow_up", status: "no_show", note: null },
  { doctorId: "doc_ca_1", slot: "11:00", token: 3, patientName: "Bhavna Shah", patientMrn: null, patientMobile: "9700033442", visitType: "new_patient", status: "arrived", note: null },
  { doctorId: "doc_ca_1", slot: "14:30", token: 4, patientName: "Karan Malhotra", patientMrn: "100366", patientMobile: "9700044553", visitType: "post_op", status: "booked", note: null },

  // ── Dr. Aditi Rao (Paediatrics) ──
  { doctorId: "doc_pd_1", slot: "09:00", token: 1, patientName: "Baby of Sunita Patil", patientMrn: null, patientMobile: "9700055664", visitType: "new_patient", status: "in_consult", note: "Neonatal review" },
  { doctorId: "doc_pd_1", slot: "10:00", token: 2, patientName: "Aryan Gupta", patientMrn: "100380", patientMobile: "9700066775", visitType: "follow_up", status: "booked", note: null },

  // ── Dr. Vikram Bhat (ENT) ──
  { doctorId: "doc_en_1", slot: "11:00", token: 1, patientName: "Suresh Babu", patientMrn: null, patientMobile: "9700077886", visitType: "new_patient", status: "booked", note: null },
  { doctorId: "doc_en_1", slot: "15:00", token: 2, patientName: "Meena Kumari", patientMrn: "100390", patientMobile: "9700088997", visitType: "follow_up", status: "booked", note: null },
];

export function makeMockAppointments(date: string): Appointment[] {
  return SEEDS.map((seed, i) => ({
    ...seed,
    id: `appt_${i + 1}`,
    date,
  }));
}
