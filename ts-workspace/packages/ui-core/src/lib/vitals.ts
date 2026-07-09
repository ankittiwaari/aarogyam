// Canonical vitals + observation reading and NEWS2 early-warning scoring.
// Shared between the doctor's chart (read) and the nurse capture screen (write)
// so a single set of clinical thresholds drives both. Numbers are stored as
// numbers (units are fixed and documented here); UI always renders the unit.

export type Consciousness = "A" | "V" | "P" | "U"; // AVPU scale

// One captured set of observations. All measurements optional so a partial set
// (e.g., SpO2 only) is valid — a half-finished capture must never be lost (§9).
export interface VitalsReading {
  id: string;
  recordedAt: string; // ISO 8601
  recordedBy: string;
  temp?: number; // °C
  heartRate?: number; // bpm
  respRate?: number; // breaths/min
  systolic?: number; // mmHg
  diastolic?: number; // mmHg
  spo2?: number; // %
  onOxygen?: boolean; // supplemental O2 at time of reading
  consciousness?: Consciousness;
  painScore?: number; // 0-10
  notes?: string;
}

// The vitals that NEWS2 scores (used as keys for the per-parameter breakdown).
export type VitalKey =
  | "respRate"
  | "spo2"
  | "onOxygen"
  | "systolic"
  | "heartRate"
  | "consciousness"
  | "temp";

// ---- NEWS2 (National Early Warning Score 2) ----
// Each parameter contributes 0-3. A score of 3 in any single parameter, or an
// aggregate >= 5, warrants escalation. Thresholds per RCP NEWS2 (SpO2 scale 1).

export type RiskBand = "low" | "low-medium" | "medium" | "high";

export interface News2Result {
  total: number;
  byParam: Partial<Record<VitalKey, number>>;
  band: RiskBand;
  hasParamThree: boolean; // any single parameter scored 3
  /** params actually present — score is "partial" if any NEWS2 param missing */
  complete: boolean;
}

function scoreRespRate(rr: number): number {
  if (rr <= 8) return 3;
  if (rr <= 11) return 1;
  if (rr <= 20) return 0;
  if (rr <= 24) return 2;
  return 3;
}

function scoreSpo2(spo2: number): number {
  if (spo2 >= 96) return 0;
  if (spo2 >= 94) return 1;
  if (spo2 >= 92) return 2;
  return 3;
}

function scoreSystolic(sys: number): number {
  if (sys <= 90) return 3;
  if (sys <= 100) return 2;
  if (sys <= 110) return 1;
  if (sys <= 219) return 0;
  return 3;
}

function scoreHeartRate(hr: number): number {
  if (hr <= 40) return 3;
  if (hr <= 50) return 1;
  if (hr <= 90) return 0;
  if (hr <= 110) return 1;
  if (hr <= 130) return 2;
  return 3;
}

function scoreTemp(temp: number): number {
  if (temp <= 35.0) return 3;
  if (temp <= 36.0) return 1;
  if (temp <= 38.0) return 0;
  if (temp <= 39.0) return 1;
  return 2;
}

const NEWS2_PARAMS: VitalKey[] = [
  "respRate",
  "spo2",
  "onOxygen",
  "systolic",
  "heartRate",
  "consciousness",
  "temp",
];

export function computeNews2(reading: Partial<VitalsReading>): News2Result {
  const byParam: Partial<Record<VitalKey, number>> = {};

  if (reading.respRate != null) byParam.respRate = scoreRespRate(reading.respRate);
  if (reading.spo2 != null) byParam.spo2 = scoreSpo2(reading.spo2);
  if (reading.onOxygen != null) byParam.onOxygen = reading.onOxygen ? 2 : 0;
  if (reading.systolic != null) byParam.systolic = scoreSystolic(reading.systolic);
  if (reading.heartRate != null) byParam.heartRate = scoreHeartRate(reading.heartRate);
  if (reading.consciousness != null)
    byParam.consciousness = reading.consciousness === "A" ? 0 : 3;
  if (reading.temp != null) byParam.temp = scoreTemp(reading.temp);

  const total = Object.values(byParam).reduce((sum, v) => sum + (v ?? 0), 0);
  const hasParamThree = Object.values(byParam).some((v) => v === 3);
  const complete = NEWS2_PARAMS.every((p) => byParam[p] != null);

  let band: RiskBand = "low";
  if (total >= 7) band = "high";
  else if (total >= 5) band = "medium";
  else if (hasParamThree) band = "low-medium";

  return { total, byParam, band, hasParamThree, complete };
}
