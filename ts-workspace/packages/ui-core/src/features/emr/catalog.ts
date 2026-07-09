// EMR reference data: drug formulary + dose templates, order catalogs, clinical
// note templates, and a common-problem (ICD-10) list. Stubbed for the front end;
// the real app replaces these with API-backed lookups behind a query cache (the
// shapes here are the contract). Item *names* are data (like clinic.ts doctor
// names) and stay as-is; UI chrome (category labels, frequency expansions, field
// labels) is translated via i18n at the call site.

import type { ComboboxItem } from "../../components/ui/Combobox";
import type { OrderCategory } from "./types";

// ---- Prescription vocabulary (codes; expansions translated in UI) ----
export const RX_FREQUENCIES = [
  "STAT",
  "OD",
  "BD",
  "TDS",
  "QID",
  "Q6H",
  "Q8H",
  "HS",
  "SOS",
  "AC",
  "PC",
  "WEEKLY",
] as const;
export type RxFrequency = (typeof RX_FREQUENCIES)[number];

export const RX_ROUTES = [
  "PO",
  "IV",
  "IM",
  "SC",
  "SL",
  "INH",
  "NEB",
  "PR",
  "TOP",
  "OPH",
] as const;
export type RxRoute = (typeof RX_ROUTES)[number];

export const RX_DURATIONS = [
  "3 days",
  "5 days",
  "7 days",
  "10 days",
  "14 days",
  "1 month",
  "Continue",
] as const;

export interface DrugDoseTemplate {
  id: string;
  dose: string;
  frequency: RxFrequency;
  duration: string;
}

export interface CatalogDrug {
  id: string;
  generic: string;
  brand?: string;
  form: string; // Tablet / Capsule / Syrup / Injection / Nebule…
  defaultRoute: RxRoute;
  strengths: string[];
  doseTemplates: DrugDoseTemplate[];
}

export const DRUG_CATALOG: CatalogDrug[] = [
  {
    id: "paracetamol",
    generic: "Paracetamol",
    brand: "Crocin / Dolo",
    form: "Tablet",
    defaultRoute: "PO",
    strengths: ["500 mg", "650 mg", "1 g"],
    doseTemplates: [
      { id: "para-tds", dose: "1 tab", frequency: "TDS", duration: "5 days" },
      { id: "para-sos", dose: "1 tab", frequency: "SOS", duration: "Continue" },
      { id: "para-iv", dose: "1 g", frequency: "Q8H", duration: "3 days" },
    ],
  },
  {
    id: "amoxiclav",
    generic: "Amoxicillin + Clavulanate",
    brand: "Augmentin",
    form: "Tablet",
    defaultRoute: "PO",
    strengths: ["375 mg", "625 mg", "1 g"],
    doseTemplates: [
      { id: "amc-bd", dose: "1 tab", frequency: "BD", duration: "5 days" },
      { id: "amc-tds", dose: "1 tab", frequency: "TDS", duration: "7 days" },
    ],
  },
  {
    id: "azithromycin",
    generic: "Azithromycin",
    brand: "Azithral",
    form: "Tablet",
    defaultRoute: "PO",
    strengths: ["250 mg", "500 mg"],
    doseTemplates: [
      { id: "azi-od", dose: "1 tab", frequency: "OD", duration: "3 days" },
    ],
  },
  {
    id: "pantoprazole",
    generic: "Pantoprazole",
    brand: "Pan / Pantop",
    form: "Tablet",
    defaultRoute: "PO",
    strengths: ["20 mg", "40 mg"],
    doseTemplates: [
      { id: "pan-od", dose: "1 tab", frequency: "OD", duration: "Continue" },
      { id: "pan-ac", dose: "1 tab", frequency: "AC", duration: "14 days" },
    ],
  },
  {
    id: "metformin",
    generic: "Metformin",
    brand: "Glycomet",
    form: "Tablet",
    defaultRoute: "PO",
    strengths: ["500 mg", "850 mg", "1 g"],
    doseTemplates: [
      { id: "met-bd", dose: "1 tab", frequency: "BD", duration: "Continue" },
      { id: "met-pc", dose: "1 tab", frequency: "PC", duration: "Continue" },
    ],
  },
  {
    id: "amlodipine",
    generic: "Amlodipine",
    brand: "Amlong",
    form: "Tablet",
    defaultRoute: "PO",
    strengths: ["2.5 mg", "5 mg", "10 mg"],
    doseTemplates: [
      { id: "aml-od", dose: "1 tab", frequency: "OD", duration: "Continue" },
    ],
  },
  {
    id: "atorvastatin",
    generic: "Atorvastatin",
    brand: "Atorva",
    form: "Tablet",
    defaultRoute: "PO",
    strengths: ["10 mg", "20 mg", "40 mg"],
    doseTemplates: [
      { id: "ator-hs", dose: "1 tab", frequency: "HS", duration: "Continue" },
    ],
  },
  {
    id: "ondansetron",
    generic: "Ondansetron",
    brand: "Emeset",
    form: "Tablet",
    defaultRoute: "PO",
    strengths: ["4 mg", "8 mg"],
    doseTemplates: [
      { id: "onda-tds", dose: "1 tab", frequency: "TDS", duration: "3 days" },
      { id: "onda-iv", dose: "4 mg", frequency: "SOS", duration: "Continue" },
    ],
  },
  {
    id: "ceftriaxone",
    generic: "Ceftriaxone",
    brand: "Monocef",
    form: "Injection",
    defaultRoute: "IV",
    strengths: ["1 g", "2 g"],
    doseTemplates: [
      { id: "cef-bd", dose: "1 g", frequency: "BD", duration: "5 days" },
      { id: "cef-od", dose: "2 g", frequency: "OD", duration: "7 days" },
    ],
  },
  {
    id: "salbutamol",
    generic: "Salbutamol",
    brand: "Asthalin",
    form: "Nebule",
    defaultRoute: "NEB",
    strengths: ["2.5 mg", "5 mg"],
    doseTemplates: [
      { id: "salb-q6", dose: "2.5 mg", frequency: "Q6H", duration: "3 days" },
      { id: "salb-sos", dose: "2.5 mg", frequency: "SOS", duration: "Continue" },
    ],
  },
  {
    id: "enoxaparin",
    generic: "Enoxaparin",
    brand: "Clexane",
    form: "Injection",
    defaultRoute: "SC",
    strengths: ["40 mg", "60 mg"],
    doseTemplates: [
      { id: "eno-od", dose: "40 mg", frequency: "OD", duration: "Continue" },
    ],
  },
  {
    id: "insulin-r",
    generic: "Insulin Regular (Human)",
    brand: "Actrapid",
    form: "Injection",
    defaultRoute: "SC",
    strengths: ["40 IU/mL", "100 IU/mL"],
    doseTemplates: [
      { id: "ins-tds", dose: "As per sliding scale", frequency: "TDS", duration: "Continue" },
    ],
  },
  {
    id: "ors",
    generic: "Oral Rehydration Salts",
    brand: "Electral",
    form: "Sachet",
    defaultRoute: "PO",
    strengths: ["21.8 g/L"],
    doseTemplates: [
      { id: "ors-sos", dose: "200 mL", frequency: "SOS", duration: "Continue" },
    ],
  },
];

// ---- Order catalogs (per category) ----
export interface CatalogOrderItem {
  code: string;
  name: string;
}

export const ORDER_CATALOGS: Record<OrderCategory, CatalogOrderItem[]> = {
  lab: [
    { code: "CBC", name: "Complete Blood Count (CBC)" },
    { code: "CRP", name: "C-Reactive Protein (CRP)" },
    { code: "LFT", name: "Liver Function Test (LFT)" },
    { code: "KFT", name: "Kidney Function Test (KFT/RFT)" },
    { code: "SE", name: "Serum Electrolytes (Na/K/Cl)" },
    { code: "FBS", name: "Fasting Blood Sugar" },
    { code: "PPBS", name: "Post-Prandial Blood Sugar" },
    { code: "HBA1C", name: "HbA1c" },
    { code: "LIPID", name: "Lipid Profile" },
    { code: "TSH", name: "Thyroid Profile (TSH/T3/T4)" },
    { code: "URINE", name: "Urine Routine & Microscopy" },
    { code: "BLOODCX", name: "Blood Culture & Sensitivity" },
    { code: "TROP", name: "Troponin I" },
    { code: "DDIMER", name: "D-Dimer" },
    { code: "ABG", name: "Arterial Blood Gas (ABG)" },
    { code: "PTINR", name: "PT / INR" },
  ],
  radiology: [
    { code: "CXR", name: "Chest X-Ray (PA view)" },
    { code: "XRAY", name: "X-Ray (specify region)" },
    { code: "USGABD", name: "Ultrasound — Abdomen & Pelvis" },
    { code: "CTHEAD", name: "CT Brain (plain)" },
    { code: "CTCHEST", name: "CT Chest (contrast)" },
    { code: "MRIBRAIN", name: "MRI Brain" },
    { code: "ECHO", name: "2D Echocardiography" },
    { code: "MAMMO", name: "Mammography" },
  ],
  procedure: [
    { code: "IVCANN", name: "IV cannulation" },
    { code: "FOLEY", name: "Urinary catheterization (Foley)" },
    { code: "DRESS", name: "Wound dressing" },
    { code: "SUTURE", name: "Suturing / staple removal" },
    { code: "NGTUBE", name: "Nasogastric tube insertion" },
    { code: "LP", name: "Lumbar puncture" },
    { code: "NEBPROC", name: "Nebulization" },
    { code: "ECG", name: "12-lead ECG" },
  ],
  nursing: [
    { code: "VITQ4", name: "Record vitals 4-hourly" },
    { code: "IOCHART", name: "Strict intake / output charting" },
    { code: "GRBS", name: "Capillary blood glucose (GRBS) — QID" },
    { code: "POS2H", name: "Position change 2-hourly" },
    { code: "FALL", name: "Fall precautions" },
    { code: "DVT", name: "DVT prophylaxis — compression stockings" },
    { code: "PRESSURE", name: "Pressure-area / skin care" },
    { code: "RESTRAINT", name: "Restraint monitoring" },
  ],
  diet: [
    { code: "NORMAL", name: "Normal / general diet" },
    { code: "DIABETIC", name: "Diabetic diet" },
    { code: "LOWSALT", name: "Low-salt (cardiac) diet" },
    { code: "SOFT", name: "Soft / semi-solid diet" },
    { code: "LIQUID", name: "Clear liquid diet" },
    { code: "RENAL", name: "Renal diet (low protein/K)" },
    { code: "HIGHPROT", name: "High-protein diet" },
    { code: "NPO", name: "Nil by mouth (NPO/NBM)" },
    { code: "RT", name: "Ryle's tube feed" },
  ],
};

// ---- Problem list catalog (common ICD-10) ----
export const PROBLEM_CATALOG: CatalogOrderItem[] = [
  { code: "I10", name: "Essential (primary) hypertension" },
  { code: "E11.9", name: "Type 2 diabetes mellitus, without complications" },
  { code: "J18.9", name: "Pneumonia, unspecified organism" },
  { code: "J44.9", name: "Chronic obstructive pulmonary disease" },
  { code: "J45.909", name: "Asthma, unspecified" },
  { code: "N39.0", name: "Urinary tract infection, site not specified" },
  { code: "K21.9", name: "Gastro-oesophageal reflux disease" },
  { code: "A09", name: "Infectious gastroenteritis & colitis" },
  { code: "I50.9", name: "Heart failure, unspecified" },
  { code: "I63.9", name: "Cerebral infarction, unspecified" },
  { code: "E78.5", name: "Hyperlipidaemia, unspecified" },
  { code: "D50.9", name: "Iron deficiency anaemia, unspecified" },
  { code: "M54.5", name: "Low back pain" },
  { code: "R51", name: "Headache" },
  { code: "B34.9", name: "Viral infection, unspecified" },
  { code: "E03.9", name: "Hypothyroidism, unspecified" },
  { code: "K35.80", name: "Acute appendicitis, unspecified" },
  { code: "O80", name: "Single spontaneous delivery" },
];

// ---- Clinical note templates ----
// Seed scaffolds the doctor edits (treated as reference data, like the formulary).
export interface NoteTemplate {
  id: string;
  name: string;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export const NOTE_TEMPLATES: NoteTemplate[] = [
  {
    id: "blank",
    name: "Blank note",
    subjective: "",
    objective: "",
    assessment: "",
    plan: "",
  },
  {
    id: "soap",
    name: "SOAP progress note",
    subjective:
      "Presenting complaint and history:\n- \nReview of systems:\n- ",
    objective:
      "General examination:\n- \nVitals: see flowsheet.\nSystemic examination:\n- ",
    assessment: "Working diagnosis / clinical impression:\n1. ",
    plan: "Investigations:\n- \nMedications:\n- \nMonitoring & follow-up:\n- ",
  },
  {
    id: "admission",
    name: "Admission note",
    subjective:
      "Chief complaint:\n- \nHistory of present illness:\n- \nPast history / comorbidities:\n- \nDrug history & allergies:\n- ",
    objective:
      "On admission — GCS, vitals, general & systemic examination:\n- ",
    assessment: "Provisional diagnosis:\n1. \nDifferentials:\n- ",
    plan: "Admit under: \nInvestigations ordered:\n- \nInitial management:\n- ",
  },
  {
    id: "progress",
    name: "Daily progress note",
    subjective: "Overnight events / complaints:\n- ",
    objective: "Vitals, intake/output, examination findings:\n- ",
    assessment: "Progress: improving / static / deteriorating\n- ",
    plan: "Plan for today:\n- ",
  },
  {
    id: "preop",
    name: "Pre-operative assessment",
    subjective: "Planned procedure & indication:\n- \nFasting status:\n- ",
    objective: "Airway, cardiorespiratory assessment, relevant investigations:\n- ",
    assessment: "ASA grade: \nFitness for anaesthesia:\n- ",
    plan: "Consent: \nPre-op orders (NPO, antibiotics, cross-match):\n- ",
  },
];

// ---- Search helpers (return ComboboxItem; case-insensitive substring) ----
function matches(haystack: string, q: string): boolean {
  return haystack.toLowerCase().includes(q.toLowerCase());
}

export function searchDrugs(query: string): ComboboxItem[] {
  return DRUG_CATALOG.filter(
    (d) =>
      matches(d.generic, query) || (d.brand ? matches(d.brand, query) : false),
  ).map((d) => ({
    id: d.id,
    label: d.brand ? `${d.generic} (${d.brand})` : d.generic,
    sublabel: `${d.form} · ${d.strengths.join(", ")}`,
  }));
}

export function searchOrderCatalog(
  category: OrderCategory,
  query: string,
): ComboboxItem[] {
  return ORDER_CATALOGS[category]
    .filter((i) => matches(i.name, query) || matches(i.code, query))
    .map((i) => ({ id: i.code, label: i.name, sublabel: i.code }));
}

export function searchProblems(query: string): ComboboxItem[] {
  return PROBLEM_CATALOG.filter(
    (p) => matches(p.name, query) || matches(p.code, query),
  ).map((p) => ({ id: p.code, label: p.name, sublabel: p.code }));
}

export function findDrug(id: string): CatalogDrug | undefined {
  return DRUG_CATALOG.find((d) => d.id === id);
}
