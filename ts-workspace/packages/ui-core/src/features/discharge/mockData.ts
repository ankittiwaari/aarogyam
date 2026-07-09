// Mock state for the Discharge & Financials views. Replace each factory with a
// TanStack Query hook once the backend exists; the shapes are the contract.

import type {
  DischargePatient,
  DischargeRecord,
  DischargeSummary,
  FinancialSummary,
} from "./types";

export function makeMockDischargePatients(): DischargePatient[] {
  return [
    {
      id: "dp_1",
      name: "Geeta Rao",
      mrn: "MRN-50200",
      bed: "201 · ICU-1",
      status: "PENDING_MEDICAL",
      summarySigned: false,
      checklists: [
        { id: "c1", textKey: "discharge.checklist.consultantSignature", isCompleted: true },
        { id: "c2", textKey: "discharge.checklist.summaryDictated", isCompleted: false },
        { id: "c3", textKey: "discharge.checklist.removeLines", isCompleted: false },
      ],
    },
    {
      id: "dp_2",
      name: "Harish Gupta",
      mrn: "MRN-50201",
      bed: "201 · ICU-2",
      status: "PENDING_MEDICAL",
      summarySigned: false,
      checklists: [
        { id: "c1", textKey: "discharge.checklist.consultantSignature", isCompleted: false },
        { id: "c2", textKey: "discharge.checklist.fitForDischarge", isCompleted: false },
      ],
    },
    {
      id: "dp_3",
      name: "Anita Sharma",
      mrn: "MRN-50421",
      bed: "104 · D1",
      status: "PENDING_PHARMACY",
      summarySigned: true,
      checklists: [
        { id: "c1", textKey: "discharge.checklist.reconcileMeds", isCompleted: true },
        { id: "c2", textKey: "discharge.checklist.returnIvFluids", isCompleted: false },
        { id: "c3", textKey: "discharge.checklist.dispenseTakeHome", isCompleted: false },
      ],
    },
    {
      id: "dp_4",
      name: "Mohammed Ali",
      mrn: "MRN-50182",
      bed: "102 · B2",
      status: "PENDING_BILLING",
      summarySigned: true,
      checklists: [
        { id: "c1", textKey: "discharge.checklist.finalBill", isCompleted: true },
        { id: "c2", textKey: "discharge.checklist.settleCoPay", isCompleted: false },
        { id: "c3", textKey: "discharge.checklist.tpaApproval", isCompleted: true },
      ],
    },
    {
      id: "dp_5",
      name: "Lata Iyer",
      mrn: "MRN-50181",
      bed: "101 · A3",
      status: "READY",
      summarySigned: true,
      checklists: [
        { id: "c1", textKey: "discharge.checklist.consultantSignature", isCompleted: true },
        { id: "c2", textKey: "discharge.checklist.finalBill", isCompleted: true },
        { id: "c3", textKey: "discharge.checklist.transportArranged", isCompleted: true },
      ],
    },
  ];
}

export function makeMockSummaries(): Record<string, DischargeSummary> {
  return {
    dp_1: {
      patientId: "dp_1",
      primaryDiagnosis: "Community-acquired pneumonia with septic shock",
      hospitalCourse:
        "Admitted via ED with hypoxia and hypotension. Started on IV Piperacillin-Tazobactam and noradrenaline support. Weaned off vasopressors by day 3, oxygen saturation stable on room air by day 5.",
      dischargeMeds: [
        "Tab Amoxicillin-Clavulanate 625 mg, TDS × 7 days",
        "Tab Paracetamol 500 mg, SOS for fever",
      ],
      followUpPlan:
        "Chest physician OPD review in 7 days with repeat chest X-ray. Return if breathlessness or fever recurs.",
    },
    dp_2: {
      patientId: "dp_2",
      primaryDiagnosis: "Acute coronary syndrome — NSTEMI",
      hospitalCourse:
        "Presented with chest pain, troponin positive. Managed medically with dual antiplatelets and statin. Echo showed mild LV dysfunction. Haemodynamically stable throughout.",
      dischargeMeds: [
        "Tab Aspirin 75 mg, OD",
        "Tab Clopidogrel 75 mg, OD",
        "Tab Atorvastatin 40 mg, HS",
      ],
      followUpPlan:
        "Cardiology OPD in 2 weeks. Lifestyle counselling provided. Cardiac rehab referral made.",
    },
    dp_5: {
      patientId: "dp_5",
      primaryDiagnosis: "Type 2 diabetes mellitus with infected diabetic foot ulcer",
      hospitalCourse:
        "Admitted with an infected right foot ulcer. Treated with IV antibiotics and surgical debridement. Blood sugars stabilised on an adjusted insulin regimen; wound granulating well at discharge.",
      dischargeMeds: [
        "Inj Insulin (Mixtard) 18-0-12 units, S/C",
        "Tab Metformin 1 g, BD",
        "Cap Pregabalin 75 mg, HS",
      ],
      followUpPlan:
        "Diabetic foot clinic in 5 days for dressing. Endocrinology OPD in 2 weeks. Strict foot-care advice given.",
    },
  };
}

// Completed discharges for the History tab. Spread across wards, dispositions
// and stay lengths so the filters and the StatusPill range are all exercised.
export function makeMockDischargeHistory(): DischargeRecord[] {
  const at = (m: number, day: number, h: number, min: number) =>
    new Date(2026, m - 1, day, h, min);

  return [
    {
      id: "dh_1",
      name: "Lakshmi Nair",
      mrn: "MRN-50090",
      age: 58,
      sex: "F",
      ward: "Cardiology",
      bed: "204 · C2",
      admittedAt: at(6, 2, 9, 10),
      dischargedAt: at(6, 9, 11, 20),
      consultant: "Dr. Suresh Menon",
      disposition: "ROUTINE",
      summary: {
        patientId: "dh_1",
        primaryDiagnosis: "Acute coronary syndrome — NSTEMI",
        hospitalCourse:
          "Presented with chest pain and a troponin rise. Managed medically with dual antiplatelets, anticoagulation and a high-intensity statin. Angiography showed single-vessel disease managed conservatively. Remained haemodynamically stable throughout.",
        dischargeMeds: [
          "Tab Aspirin 75 mg, OD",
          "Tab Clopidogrel 75 mg, OD",
          "Tab Atorvastatin 40 mg, HS",
          "Tab Metoprolol 25 mg, BD",
        ],
        followUpPlan:
          "Cardiology OPD review in 2 weeks. Cardiac rehabilitation referral made. Return immediately if chest pain recurs.",
      },
    },
    {
      id: "dh_2",
      name: "Ramesh Yadav",
      mrn: "MRN-50104",
      age: 71,
      sex: "M",
      ward: "General Medicine",
      bed: "110 · D4",
      admittedAt: at(6, 5, 16, 40),
      dischargedAt: at(6, 11, 10, 5),
      consultant: "Dr. Kavita Rao",
      disposition: "ROUTINE",
      summary: {
        patientId: "dh_2",
        primaryDiagnosis: "Acute exacerbation of COPD",
        hospitalCourse:
          "Admitted with breathlessness and increased sputum. Treated with nebulised bronchodilators, systemic steroids and antibiotics. Weaned off oxygen by day 4 and mobilised independently before discharge.",
        dischargeMeds: [
          "Inhaler Formoterol-Budesonide, 2 puffs BD",
          "Tab Prednisolone 20 mg, OD × 5 days",
          "Tab Azithromycin 500 mg, OD × 3 days",
        ],
        followUpPlan:
          "Chest physician OPD in 1 week. Inhaler technique reviewed. Smoking cessation counselling provided.",
      },
    },
    {
      id: "dh_3",
      name: "Imran Sheikh",
      mrn: "MRN-50133",
      age: 44,
      sex: "M",
      ward: "Surgery",
      bed: "302 · S1",
      admittedAt: at(6, 8, 22, 15),
      dischargedAt: at(6, 10, 12, 0),
      consultant: "Dr. Anil Kapoor",
      disposition: "LAMA",
      summary: {
        patientId: "dh_3",
        primaryDiagnosis: "Acute appendicitis",
        hospitalCourse:
          "Admitted for planned appendicectomy. Started on IV antibiotics and analgesia. Patient and family elected to leave against medical advice before surgery. Risks of perforation and peritonitis explained and a LAMA form signed.",
        dischargeMeds: [
          "Tab Paracetamol 500 mg, SOS for pain",
          "Cap Amoxicillin-Clavulanate 625 mg, TDS",
        ],
        followUpPlan:
          "Advised to seek immediate surgical care if pain worsens, fever develops, or abdomen becomes rigid. LAMA risks explained and documented.",
      },
    },
    {
      id: "dh_4",
      name: "Sunita Devi",
      mrn: "MRN-50140",
      age: 29,
      sex: "F",
      ward: "Obstetrics",
      bed: "201 · M2",
      admittedAt: at(6, 10, 5, 30),
      dischargedAt: at(6, 13, 9, 45),
      consultant: "Dr. Meera Joshi",
      disposition: "ROUTINE",
      summary: {
        patientId: "dh_4",
        primaryDiagnosis: "Term pregnancy — lower-segment caesarean section",
        hospitalCourse:
          "Admitted in early labour. Underwent an uncomplicated LSCS for non-progress; delivered a healthy male infant. Post-operative recovery uneventful, wound healthy, breastfeeding established.",
        dischargeMeds: [
          "Tab Cefixime 200 mg, BD × 5 days",
          "Tab Diclofenac 50 mg, BD × 3 days",
          "Tab Ferrous ascorbate + Folic acid, OD",
        ],
        followUpPlan:
          "Suture review in 7 days. Postnatal OPD in 6 weeks. Newborn immunisation schedule explained.",
      },
    },
    {
      id: "dh_5",
      name: "Joseph D'Souza",
      mrn: "MRN-50061",
      age: 66,
      sex: "M",
      ward: "ICU",
      bed: "ICU · 3",
      admittedAt: at(5, 28, 2, 5),
      dischargedAt: at(6, 6, 4, 30),
      consultant: "Dr. Suresh Menon",
      disposition: "DECEASED",
      summary: {
        patientId: "dh_5",
        primaryDiagnosis: "Septic shock with multi-organ dysfunction",
        hospitalCourse:
          "Admitted to ICU with septic shock from a urinary source. Required mechanical ventilation, vasopressor support and renal replacement therapy. Despite maximal supportive care the patient deteriorated with refractory shock and expired.",
        dischargeMeds: [],
        followUpPlan:
          "Patient expired despite maximal supportive care. Death summary issued and cause of death documented. Bereavement support provided to family; body released after formalities.",
      },
    },
    {
      id: "dh_6",
      name: "Fatima Begum",
      mrn: "MRN-50158",
      age: 52,
      sex: "F",
      ward: "Nephrology",
      bed: "105 · B1",
      admittedAt: at(6, 9, 13, 20),
      dischargedAt: at(6, 14, 15, 10),
      consultant: "Dr. Rahul Desai",
      disposition: "TRANSFERRED",
      summary: {
        patientId: "dh_6",
        primaryDiagnosis: "Chronic kidney disease stage 5",
        hospitalCourse:
          "Admitted with uraemic symptoms and fluid overload. Stabilised with two sessions of haemodialysis via a temporary catheter. Transferred to a tertiary centre for permanent dialysis access and transplant work-up.",
        dischargeMeds: [
          "Tab Torsemide 20 mg, OD",
          "Cap Sevelamer 800 mg, TDS with meals",
          "Inj Erythropoietin 4000 IU, S/C weekly",
        ],
        followUpPlan:
          "Transferred to nephrology at the referral centre with records and imaging. Continue dialysis as scheduled there.",
      },
    },
    {
      id: "dh_7",
      name: "Arjun Pillai",
      mrn: "MRN-50171",
      age: 35,
      sex: "M",
      ward: "Orthopaedics",
      bed: "210 · O2",
      admittedAt: at(6, 11, 18, 0),
      dischargedAt: at(6, 14, 11, 30),
      consultant: "Dr. Vikram Shah",
      disposition: "ROUTINE",
      summary: {
        patientId: "dh_7",
        primaryDiagnosis: "Closed fracture of the right tibial shaft",
        hospitalCourse:
          "Road-traffic injury with an isolated closed tibial fracture. Underwent open reduction and internal fixation with an intramedullary nail. Post-operative neurovascular status intact; mobilised non-weight-bearing with a walker.",
        dischargeMeds: [
          "Tab Aceclofenac-Paracetamol, BD × 5 days",
          "Cap Pantoprazole 40 mg, OD",
          "Tab Calcium + Vitamin D3, OD",
        ],
        followUpPlan:
          "Orthopaedic OPD in 2 weeks for suture removal and X-ray. Strict non-weight-bearing until reviewed. Physiotherapy advice given.",
      },
    },
    {
      id: "dh_8",
      name: "Geeta Rao",
      mrn: "MRN-50200",
      age: 47,
      sex: "F",
      ward: "ICU",
      bed: "201 · ICU-1",
      admittedAt: at(6, 7, 7, 50),
      dischargedAt: at(6, 15, 10, 15),
      consultant: "Dr. Kavita Rao",
      disposition: "ROUTINE",
      summary: {
        patientId: "dh_8",
        primaryDiagnosis: "Community-acquired pneumonia with septic shock",
        hospitalCourse:
          "Admitted via the ED with hypoxia and hypotension. Started on IV Piperacillin-Tazobactam and noradrenaline support. Weaned off vasopressors by day 3; oxygen saturation stable on room air by day 5.",
        dischargeMeds: [
          "Tab Amoxicillin-Clavulanate 625 mg, TDS × 7 days",
          "Tab Paracetamol 500 mg, SOS for fever",
        ],
        followUpPlan:
          "Chest physician OPD review in 7 days with a repeat chest X-ray. Return if breathlessness or fever recurs.",
      },
    },
    {
      id: "dh_9",
      name: "Prakash Jha",
      mrn: "MRN-50166",
      age: 39,
      sex: "M",
      ward: "General Medicine",
      bed: "108 · D2",
      admittedAt: at(6, 12, 20, 40),
      dischargedAt: at(6, 13, 14, 0),
      consultant: "Dr. Rahul Desai",
      disposition: "ABSCONDED",
      summary: {
        patientId: "dh_9",
        primaryDiagnosis: "Alcohol withdrawal syndrome",
        hospitalCourse:
          "Admitted with tremors and agitation on alcohol withdrawal. Started on benzodiazepine tapering and thiamine supplementation. Absconded from the ward on day 2 before the regimen was complete.",
        dischargeMeds: [],
        followUpPlan:
          "Patient absconded from the ward; left without medical advice. Attempts to contact next of kin documented. Security and duty officer informed as per policy.",
      },
    },
  ];
}

export function makeMockFinancials(): Record<string, FinancialSummary> {
  return {
    // Over the approved limit → triggers the red "limit exceeded" alert.
    dp_1: {
      patientId: "dp_1",
      totalRunningBill: 247500,
      insuranceApprovedAmount: 200000,
      insuranceStatus: "APPROVED",
      breakdown: [
        { name: "Room Rent", amount: 96000, colorCode: "--color-primary" },
        { name: "Pharmacy", amount: 72500, colorCode: "--color-warning" },
        { name: "Diagnostics", amount: 49000, colorCode: "--color-success" },
        { name: "Doctor Fees", amount: 30000, colorCode: "--color-neutral" },
      ],
    },
    // Close to the limit (>80%, <100%) → amber.
    dp_2: {
      patientId: "dp_2",
      totalRunningBill: 138000,
      insuranceApprovedAmount: 150000,
      insuranceStatus: "APPROVED",
      breakdown: [
        { name: "Room Rent", amount: 48000, colorCode: "--color-primary" },
        { name: "Pharmacy", amount: 34000, colorCode: "--color-warning" },
        { name: "Diagnostics", amount: 41000, colorCode: "--color-success" },
        { name: "Doctor Fees", amount: 15000, colorCode: "--color-neutral" },
      ],
    },
    // Comfortably within limit → green.
    dp_4: {
      patientId: "dp_4",
      totalRunningBill: 58000,
      insuranceApprovedAmount: 120000,
      insuranceStatus: "PENDING",
      breakdown: [
        { name: "Room Rent", amount: 24000, colorCode: "--color-primary" },
        { name: "Pharmacy", amount: 14000, colorCode: "--color-warning" },
        { name: "Diagnostics", amount: 12000, colorCode: "--color-success" },
        { name: "Doctor Fees", amount: 8000, colorCode: "--color-neutral" },
      ],
    },
  };
}
