// Clinic reference data. Stubbed for now; replace with API-backed lookups (and
// move into a query cache) once the directory service exists. Stored as stable
// identifiers — display labels are translated via i18n.

export const VISIT_TYPES = [
  "new_patient",
  "follow_up",
  "post_op",
  "walk_in",
  "referral",
] as const;
export type VisitType = (typeof VISIT_TYPES)[number];

export const PAYMENT_CATEGORIES = [
  "cash",
  "private_insurance",
  "corporate_scheme",
  "government_scheme",
] as const;
export type PaymentCategory = (typeof PAYMENT_CATEGORIES)[number];

// "Cash" means no third-party payer; insurer/scheme/TPA fields must hide for it.
export function payerFieldsApply(category: PaymentCategory | "" | undefined): boolean {
  return category !== "" && category !== undefined && category !== "cash";
}

// Department identifiers are stable; display names come from i18n
// (clinic.departments.<id>).
export const DEPARTMENTS = [
  "general_medicine",
  "orthopaedics",
  "cardiology",
  "paediatrics",
  "obgyn",
  "ent",
  "dermatology",
  "ophthalmology",
  "neurology",
  "gastroenterology",
] as const;
export type Department = (typeof DEPARTMENTS)[number];

export type Doctor = {
  id: string;
  name: string;
  department: Department;
};

// Small stub directory. The contract — `{id, name, department}` — is what the
// real `/api/doctors` endpoint should return.
export const DOCTORS: ReadonlyArray<Doctor> = [
  { id: "doc_gm_1", name: "Dr. Priya Iyer", department: "general_medicine" },
  { id: "doc_gm_2", name: "Dr. Anand Verma", department: "general_medicine" },
  { id: "doc_or_1", name: "Dr. Rohan Mehta", department: "orthopaedics" },
  { id: "doc_or_2", name: "Dr. Kavita Joshi", department: "orthopaedics" },
  { id: "doc_ca_1", name: "Dr. Sundar Krishnan", department: "cardiology" },
  { id: "doc_ca_2", name: "Dr. Meera Subramanian", department: "cardiology" },
  { id: "doc_pd_1", name: "Dr. Aditi Rao", department: "paediatrics" },
  { id: "doc_pd_2", name: "Dr. Suresh Nair", department: "paediatrics" },
  { id: "doc_og_1", name: "Dr. Nandita Sharma", department: "obgyn" },
  { id: "doc_og_2", name: "Dr. Lakshmi Pillai", department: "obgyn" },
  { id: "doc_en_1", name: "Dr. Vikram Bhat", department: "ent" },
  { id: "doc_de_1", name: "Dr. Reema Kapoor", department: "dermatology" },
  { id: "doc_op_1", name: "Dr. Arvind Menon", department: "ophthalmology" },
  { id: "doc_ne_1", name: "Dr. Prakash Reddy", department: "neurology" },
  { id: "doc_ga_1", name: "Dr. Sneha Banerjee", department: "gastroenterology" },
];

export function doctorsForDepartment(
  department: Department | "" | undefined,
): ReadonlyArray<Doctor> {
  if (!department) return [];
  return DOCTORS.filter((d) => d.department === department);
}
