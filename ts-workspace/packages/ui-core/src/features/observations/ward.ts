// The ward roster for the vitals & observation capture screen — the single
// source for "which patients can I record observations on". Patient ids match
// the Nursing Station roster (pt_1…pt_5) so its glance can deep-link here with
// `/observations?patient=<id>`. Local mock state only (no backend yet).

import type {
  BannerAlert,
  BannerSex,
} from "../../components/patterns/PatientBanner";
import type { VitalsReading } from "../../lib/vitals";

export const RECORDING_NURSE = "Sr. Anita Das";

export interface WardPatient {
  id: string;
  name: string;
  honorific?: string;
  ageDisplay: string;
  sex: BannerSex;
  uhid: string;
  abha?: string;
  ward?: string;
  bed?: string;
  encounterLabel?: string;
  allergies: string[] | "unknown";
  alerts: BannerAlert[];
}

export function makeWard(): WardPatient[] {
  return [
    {
      id: "pt_1",
      name: "Geeta Rao",
      honorific: "Mrs",
      ageDisplay: "72Y",
      sex: "female",
      uhid: "100501",
      abha: "21-1122-3344-5566",
      ward: "Critical Care — Floor 2",
      bed: "ICU-1 · Bed 201",
      encounterLabel: "IPD-4501",
      allergies: ["Penicillin"],
      alerts: [{ kind: "infection", label: "Contact precautions" }],
    },
    {
      id: "pt_2",
      name: "Harish Gupta",
      honorific: "Mr",
      ageDisplay: "64Y",
      sex: "male",
      uhid: "100502",
      ward: "Critical Care — Floor 2",
      bed: "ICU-2 · Bed 202",
      encounterLabel: "IPD-4502",
      allergies: "unknown",
      alerts: [],
    },
    {
      id: "pt_3",
      name: "Anita Sharma",
      honorific: "Ms",
      ageDisplay: "45Y",
      sex: "female",
      uhid: "100521",
      abha: "33-4455-6677-8899",
      ward: "General Medical — Floor 3",
      bed: "Bed 104 · D1",
      encounterLabel: "IPD-4521",
      allergies: ["Sulfa drugs"],
      alerts: [{ kind: "fall_risk", label: "Fall risk" }],
    },
    {
      id: "pt_4",
      name: "Mohammed Ali",
      honorific: "Mr",
      ageDisplay: "58Y",
      sex: "male",
      uhid: "100483",
      ward: "General Medical — Floor 3",
      bed: "Bed 102 · B2",
      encounterLabel: "IPD-4482",
      allergies: "unknown",
      alerts: [],
    },
    {
      id: "pt_5",
      name: "Lata Iyer",
      honorific: "Mrs",
      ageDisplay: "67Y",
      sex: "female",
      uhid: "100481",
      ward: "General Medical — Floor 3",
      bed: "Bed 101 · A3",
      encounterLabel: "IPD-4481",
      allergies: ["Iodine contrast"],
      alerts: [{ kind: "dnr", label: "DNR" }],
    },
  ];
}

// Seeded observation history per patient, newest first. Values are tuned so the
// latest NEWS2 spans high → low across the roster (so triage ordering is visible).
export function makeWardReadings(): Record<string, VitalsReading[]> {
  return {
    pt_1: [
      {
        id: "r_p1_3",
        recordedAt: "2026-06-19T07:30:00",
        recordedBy: RECORDING_NURSE,
        temp: 38.6,
        heartRate: 122,
        respRate: 26,
        systolic: 96,
        diastolic: 60,
        spo2: 89,
        onOxygen: true,
        consciousness: "V",
        painScore: 4,
        notes: "Drowsy, roused to voice. ICU consultant informed.",
      },
      {
        id: "r_p1_2",
        recordedAt: "2026-06-19T03:30:00",
        recordedBy: RECORDING_NURSE,
        temp: 39.1,
        heartRate: 130,
        respRate: 28,
        systolic: 92,
        diastolic: 58,
        spo2: 88,
        onOxygen: true,
        consciousness: "V",
        painScore: 5,
      },
      {
        id: "r_p1_1",
        recordedAt: "2026-06-18T23:30:00",
        recordedBy: RECORDING_NURSE,
        temp: 38.9,
        heartRate: 124,
        respRate: 24,
        systolic: 98,
        diastolic: 62,
        spo2: 90,
        onOxygen: true,
        consciousness: "A",
        painScore: 4,
      },
    ],
    pt_2: [
      {
        id: "r_p2_2",
        recordedAt: "2026-06-19T07:00:00",
        recordedBy: RECORDING_NURSE,
        temp: 37.2,
        heartRate: 112,
        respRate: 23,
        systolic: 132,
        diastolic: 84,
        spo2: 93,
        onOxygen: false,
        consciousness: "A",
        painScore: 2,
      },
      {
        id: "r_p2_1",
        recordedAt: "2026-06-19T03:00:00",
        recordedBy: RECORDING_NURSE,
        temp: 37.0,
        heartRate: 104,
        respRate: 22,
        systolic: 138,
        diastolic: 86,
        spo2: 94,
        onOxygen: false,
        consciousness: "A",
        painScore: 2,
      },
    ],
    pt_3: [
      {
        id: "r_p3_2",
        recordedAt: "2026-06-19T06:30:00",
        recordedBy: RECORDING_NURSE,
        temp: 37.6,
        heartRate: 96,
        respRate: 21,
        systolic: 124,
        diastolic: 78,
        spo2: 96,
        onOxygen: false,
        consciousness: "A",
        painScore: 6,
        notes: "Reports lower back pain after fall. Neuro obs normal.",
      },
      {
        id: "r_p3_1",
        recordedAt: "2026-06-19T02:30:00",
        recordedBy: RECORDING_NURSE,
        temp: 37.4,
        heartRate: 90,
        respRate: 20,
        systolic: 128,
        diastolic: 80,
        spo2: 97,
        onOxygen: false,
        consciousness: "A",
        painScore: 5,
      },
    ],
    pt_4: [
      {
        id: "r_p4_1",
        recordedAt: "2026-06-19T06:00:00",
        recordedBy: RECORDING_NURSE,
        temp: 37.0,
        heartRate: 84,
        respRate: 18,
        systolic: 126,
        diastolic: 80,
        spo2: 97,
        onOxygen: false,
        consciousness: "A",
        painScore: 1,
      },
    ],
    pt_5: [
      {
        id: "r_p5_1",
        recordedAt: "2026-06-19T05:30:00",
        recordedBy: RECORDING_NURSE,
        temp: 36.6,
        heartRate: 72,
        respRate: 16,
        systolic: 122,
        diastolic: 78,
        spo2: 98,
        onOxygen: false,
        consciousness: "A",
        painScore: 0,
      },
    ],
  };
}
