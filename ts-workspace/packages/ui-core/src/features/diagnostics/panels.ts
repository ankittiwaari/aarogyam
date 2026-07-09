// Diagnostic reference data: lab analyte panels (with reference ranges) and
// radiology reporting templates. Stable identifiers only — display labels and
// template bodies are translated via i18n (diagnostics.analytes.*,
// diagnostics.panels.*, diagnostics.templates.*). Replace with a lab/RIS
// dictionary service once it exists.

export type ResultFlag = "low" | "high" | "normal";

// A reference range. `low`/`high` are null when only one bound is clinically
// meaningful (e.g. cholesterol has an upper limit but no "too low" flag).
type AnalyteDef = {
  unit: string;
  low: number | null;
  high: number | null;
  // Decimal places for display/entry so values render with consistent precision.
  decimals: number;
};

export const ANALYTES = {
  // Complete Blood Count
  hemoglobin: { unit: "g/dL", low: 13.0, high: 17.0, decimals: 1 },
  rbc: { unit: "10⁶/µL", low: 4.5, high: 5.9, decimals: 2 },
  wbc: { unit: "10³/µL", low: 4.0, high: 11.0, decimals: 1 },
  platelets: { unit: "10³/µL", low: 150, high: 410, decimals: 0 },
  hematocrit: { unit: "%", low: 40, high: 52, decimals: 0 },
  // Lipid panel
  cholesterol: { unit: "mg/dL", low: null, high: 200, decimals: 0 },
  triglycerides: { unit: "mg/dL", low: null, high: 150, decimals: 0 },
  hdl: { unit: "mg/dL", low: 40, high: null, decimals: 0 },
  ldl: { unit: "mg/dL", low: null, high: 100, decimals: 0 },
  // Fasting glucose
  glucoseFasting: { unit: "mg/dL", low: 70, high: 100, decimals: 0 },
  // Thyroid
  tsh: { unit: "µIU/mL", low: 0.4, high: 4.0, decimals: 2 },
  // Liver function
  bilirubinTotal: { unit: "mg/dL", low: null, high: 1.2, decimals: 1 },
  sgpt: { unit: "U/L", low: null, high: 56, decimals: 0 },
  sgot: { unit: "U/L", low: null, high: 40, decimals: 0 },
} as const satisfies Record<string, AnalyteDef>;

export type AnalyteId = keyof typeof ANALYTES;

export const PANELS = {
  cbc: { analytes: ["hemoglobin", "rbc", "wbc", "platelets", "hematocrit"] },
  lipid: { analytes: ["cholesterol", "triglycerides", "hdl", "ldl"] },
  glucose: { analytes: ["glucoseFasting"] },
  thyroid: { analytes: ["tsh"] },
  lft: { analytes: ["bilirubinTotal", "sgpt", "sgot"] },
} as const satisfies Record<string, { analytes: AnalyteId[] }>;

export type PanelId = keyof typeof PANELS;

export function analytesForPanel(panelId: PanelId): readonly AnalyteId[] {
  return PANELS[panelId].analytes;
}

// Classify a measured value against its reference range. One-sided ranges only
// flag on the bound that exists.
export function flagFor(value: number, analyteId: AnalyteId): ResultFlag {
  const { low, high } = ANALYTES[analyteId];
  if (low !== null && value < low) return "low";
  if (high !== null && value > high) return "high";
  return "normal";
}

// Human-readable reference range, e.g. "13.0–17.0", "≤ 200", "≥ 40". Units are
// rendered separately so this stays purely numeric/tabular.
export function referenceRangeLabel(analyteId: AnalyteId): string {
  const { low, high, decimals } = ANALYTES[analyteId];
  const fmt = (n: number) => n.toFixed(decimals);
  if (low !== null && high !== null) return `${fmt(low)}–${fmt(high)}`;
  if (high !== null) return `≤ ${fmt(high)}`;
  if (low !== null) return `≥ ${fmt(low)}`;
  return "—";
}

export const RADIOLOGY_MODALITIES = ["X-RAY", "CT", "MRI"] as const;
export type Modality = (typeof RADIOLOGY_MODALITIES)[number];

// Reporting templates. The prose body lives in i18n (diagnostics.templates.<id>.body)
// so it is translatable; here we only bind a template to its modality.
export const RADIOLOGY_TEMPLATES = {
  normal_chest_xray: { modality: "X-RAY" },
  normal_knee_mri: { modality: "MRI" },
  normal_ct_head: { modality: "CT" },
  normal_mri_brain: { modality: "MRI" },
} as const satisfies Record<string, { modality: Modality }>;

export type TemplateId = keyof typeof RADIOLOGY_TEMPLATES;

export function templatesForModality(modality: Modality): TemplateId[] {
  return (Object.keys(RADIOLOGY_TEMPLATES) as TemplateId[]).filter(
    (id) => RADIOLOGY_TEMPLATES[id].modality === modality,
  );
}
