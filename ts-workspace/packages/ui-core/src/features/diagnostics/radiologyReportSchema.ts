import type { TFunction } from "i18next";
import { z } from "zod";

// A study can only be signed off with a non-trivial report body.
export function makeRadiologyReportSchema(t: TFunction) {
  return z.object({
    text: z
      .string()
      .trim()
      .min(10, { message: t("diagnostics.radiology.errors.textRequired") }),
  });
}

export type RadiologyReportInput = z.infer<ReturnType<typeof makeRadiologyReportSchema>>;
