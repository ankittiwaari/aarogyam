import type { TFunction } from "i18next";
import { z } from "zod";
import {
  estimatedDOBFromAge,
  isAadhaar,
  isABHA,
  isEmail,
  isIndianMobile,
  isPIN,
  normalizeAadhaar,
  normalizeABHA,
  normalizeMobile,
  parseIndianDate,
} from "../../lib/format";
import {
  DEPARTMENTS,
  DOCTORS,
  PAYMENT_CATEGORIES,
  VISIT_TYPES,
  payerFieldsApply,
} from "../../lib/clinic";
import { INDIAN_STATES_UTS } from "../../lib/india";

export const SEX_VALUES = ["male", "female", "other"] as const;
export type Sex = (typeof SEX_VALUES)[number];

export const DOB_MODES = ["dob", "age"] as const;
export type DobMode = (typeof DOB_MODES)[number];

export function makeRegistrationSchema(t: TFunction) {
  const stateSet = new Set<string>(INDIAN_STATES_UTS);
  const visitTypeSet = new Set<string>(VISIT_TYPES);
  const departmentSet = new Set<string>(DEPARTMENTS);
  const paymentCategorySet = new Set<string>(PAYMENT_CATEGORIES);
  const doctorIdSet = new Set<string>(DOCTORS.map((d) => d.id));
  const doctorById = new Map(DOCTORS.map((d) => [d.id, d]));

  return z
    .object({
      // ---- Identity ----
      honorific: z.string().optional(),
      fullName: z
        .string()
        .trim()
        .min(1, t("registration.errors.fullNameRequired"))
        .max(120),
      sex: z.string().refine((v) => (SEX_VALUES as readonly string[]).includes(v), {
        message: t("registration.errors.sexRequired"),
      }),
      dobMode: z.enum(DOB_MODES),
      dob: z.string().optional(),
      ageYears: z.string().optional(),
      bloodGroup: z.string().optional(),

      // ---- Contact ----
      mobile: z
        .string()
        .min(1, t("registration.errors.mobileRequired"))
        .refine(isIndianMobile, { message: t("registration.errors.mobileFormat") }),
      altMobile: z
        .string()
        .refine((v) => v === "" || isIndianMobile(v), {
          message: t("registration.errors.altMobileFormat"),
        })
        .optional()
        .default(""),
      email: z
        .string()
        .refine((v) => v === "" || isEmail(v), {
          message: t("registration.errors.emailFormat"),
        })
        .optional()
        .default(""),
      addressLine1: z
        .string()
        .trim()
        .min(1, t("registration.errors.addressLine1Required")),
      addressLine2: z.string().optional().default(""),
      city: z.string().trim().min(1, t("registration.errors.cityRequired")),
      state: z.string().refine((v) => stateSet.has(v), {
        message: t("registration.errors.stateRequired"),
      }),
      pin: z
        .string()
        .refine(isPIN, { message: t("registration.errors.pinFormat") }),

      // ---- Visit / encounter ----
      visitType: z.string().refine((v) => visitTypeSet.has(v), {
        message: t("registration.errors.visitTypeRequired"),
      }),
      department: z.string().refine((v) => departmentSet.has(v), {
        message: t("registration.errors.departmentRequired"),
      }),
      consultingDoctor: z.string().refine((v) => doctorIdSet.has(v), {
        message: t("registration.errors.consultingDoctorRequired"),
      }),
      sourceOfReferral: z.string().optional().default(""),

      // ---- Payer / billing ----
      paymentCategory: z.string().refine((v) => paymentCategorySet.has(v), {
        message: t("registration.errors.paymentCategoryRequired"),
      }),
      payerName: z.string().optional().default(""),
      policyMemberId: z.string().optional().default(""),

      // ---- Identifiers (optional per §11) ----
      aadhaar: z
        .string()
        .refine((v) => v === "" || isAadhaar(v), {
          message: t("registration.errors.aadhaarFormat"),
        })
        .optional()
        .default(""),
      abha: z
        .string()
        .refine((v) => v === "" || isABHA(v), {
          message: t("registration.errors.abhaFormat"),
        })
        .optional()
        .default(""),
    })
    .superRefine((data, ctx) => {
      if (data.dobMode === "dob") {
        if (!data.dob || data.dob.trim() === "") {
          ctx.addIssue({
            code: "custom",
            path: ["dob"],
            message: t("registration.errors.dobRequired"),
          });
        } else {
          const parsed = parseIndianDate(data.dob);
          if (!parsed) {
            ctx.addIssue({
              code: "custom",
              path: ["dob"],
              message: t("registration.errors.dobFormat"),
            });
          } else if (parsed.getTime() > Date.now()) {
            ctx.addIssue({
              code: "custom",
              path: ["dob"],
              message: t("registration.errors.dobFuture"),
            });
          }
        }
      } else {
        const raw = data.ageYears?.trim() ?? "";
        if (raw === "") {
          ctx.addIssue({
            code: "custom",
            path: ["ageYears"],
            message: t("registration.errors.ageRequired"),
          });
        } else {
          const n = Number(raw);
          if (!Number.isInteger(n) || n < 0 || n > 150) {
            ctx.addIssue({
              code: "custom",
              path: ["ageYears"],
              message: t("registration.errors.ageRange"),
            });
          }
        }
      }

      // Doctor must actually practise in the selected department — guards
      // against a stale value left over if the user changed departments after
      // selecting a doctor.
      if (data.department && data.consultingDoctor) {
        const doc = doctorById.get(data.consultingDoctor);
        if (doc && doc.department !== data.department) {
          ctx.addIssue({
            code: "custom",
            path: ["consultingDoctor"],
            message: t("registration.errors.consultingDoctorMismatch"),
          });
        }
      }

      // Insurer / scheme / TPA fields are required only when the patient is
      // not paying out-of-pocket (§8 reveal-don't-disable conditional rules).
      if (payerFieldsApply(data.paymentCategory as never)) {
        if (!data.payerName || data.payerName.trim() === "") {
          ctx.addIssue({
            code: "custom",
            path: ["payerName"],
            message: t("registration.errors.payerNameRequired"),
          });
        }
        if (!data.policyMemberId || data.policyMemberId.trim() === "") {
          ctx.addIssue({
            code: "custom",
            path: ["policyMemberId"],
            message: t("registration.errors.policyMemberIdRequired"),
          });
        }
      }
    })
    .transform((data) => {
      // Normalize identifiers before the form payload leaves the boundary.
      let dob: Date | null = null;
      let dobEstimated = false;
      if (data.dobMode === "dob" && data.dob) {
        dob = parseIndianDate(data.dob);
      } else if (data.dobMode === "age" && data.ageYears) {
        dob = estimatedDOBFromAge(Number(data.ageYears));
        dobEstimated = true;
      }
      const usesPayer = payerFieldsApply(data.paymentCategory as never);
      return {
        honorific: data.honorific || null,
        fullName: data.fullName,
        sex: data.sex as Sex,
        dob,
        dobEstimated,
        bloodGroup: data.bloodGroup || null,
        mobile: normalizeMobile(data.mobile),
        altMobile: data.altMobile ? normalizeMobile(data.altMobile) : null,
        email: data.email ? data.email.toLowerCase() : null,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2 || null,
        city: data.city,
        state: data.state,
        pin: data.pin,
        visit: {
          type: data.visitType,
          department: data.department,
          consultingDoctorId: data.consultingDoctor,
          sourceOfReferral: data.sourceOfReferral?.trim() || null,
        },
        payer: usesPayer
          ? {
              category: data.paymentCategory,
              name: data.payerName.trim(),
              policyMemberId: data.policyMemberId.trim(),
            }
          : { category: "cash" as const, name: null, policyMemberId: null },
        aadhaar: data.aadhaar ? normalizeAadhaar(data.aadhaar) : null,
        abha: data.abha ? normalizeABHA(data.abha) : null,
      };
    });
}

export type RegistrationSchema = ReturnType<typeof makeRegistrationSchema>;
export type RegistrationValues = z.infer<RegistrationSchema>;
export type RegistrationInput = z.input<RegistrationSchema>;
