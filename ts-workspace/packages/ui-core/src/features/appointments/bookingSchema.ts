import type { TFunction } from "i18next";
import { z } from "zod";
import { isIndianMobile, normalizeMobile } from "../../lib/format";
import { VISIT_TYPES } from "../../lib/clinic";

// Validation source for the slot-booking form. Doctor / slot / date are fixed
// context (the cell that was clicked), so they are not part of this schema —
// only the patient + visit details the receptionist types are validated here.
export function makeBookingSchema(t: TFunction) {
  const visitTypeSet = new Set<string>(VISIT_TYPES);

  return z
    .object({
      patientName: z
        .string()
        .trim()
        .min(1, t("appointments.book.errors.nameRequired"))
        .max(120),
      mobile: z
        .string()
        .min(1, t("appointments.book.errors.mobileRequired"))
        .refine(isIndianMobile, {
          message: t("appointments.book.errors.mobileFormat"),
        }),
      // Optional: blank means a not-yet-registered (new) patient.
      mrn: z.string().optional().default(""),
      visitType: z.string().refine((v) => visitTypeSet.has(v), {
        message: t("appointments.book.errors.visitTypeRequired"),
      }),
      note: z.string().optional().default(""),
    })
    .transform((d) => ({
      patientName: d.patientName,
      mobile: normalizeMobile(d.mobile),
      mrn: d.mrn?.trim() || null,
      visitType: d.visitType,
      note: d.note?.trim() || null,
    }));
}

export type BookingSchema = ReturnType<typeof makeBookingSchema>;
export type BookingValues = z.infer<BookingSchema>;
export type BookingInput = z.input<BookingSchema>;
