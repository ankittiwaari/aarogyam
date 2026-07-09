import type { TFunction } from "i18next";
import { z } from "zod";
import type { Consciousness } from "../../lib/vitals";

export const CONSCIOUSNESS_VALUES: Consciousness[] = ["A", "V", "P", "U"];

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

// Numeric vitals arrive as input strings; a blank field is valid (a partial set
// is allowed — §9), but any entered value must be in a plausible clinical range.
export function makeObservationSchema(t: TFunction) {
  const optionalNum = (min: number, max: number, message: string) =>
    z.string().refine(
      (v) => {
        const s = v.trim();
        if (s === "") return true;
        const n = Number(s);
        return Number.isFinite(n) && n >= min && n <= max;
      },
      { message },
    );

  return z
    .object({
      timeHHmm: z
        .string()
        .regex(TIME_RE, { message: t("observations.errors.time") }),
      temp: optionalNum(30, 44, t("observations.errors.temp")),
      heartRate: optionalNum(20, 250, t("observations.errors.heartRate")),
      respRate: optionalNum(0, 60, t("observations.errors.respRate")),
      systolic: optionalNum(40, 300, t("observations.errors.systolic")),
      diastolic: optionalNum(20, 200, t("observations.errors.diastolic")),
      spo2: optionalNum(50, 100, t("observations.errors.spo2")),
      onOxygen: z.boolean(),
      consciousness: z.enum(["A", "V", "P", "U"]),
      painScore: optionalNum(0, 10, t("observations.errors.painScore")),
      notes: z.string(),
    })
    .superRefine((val, ctx) => {
      // Require at least one measurement so an empty capture can't be saved.
      const anyVital = [
        val.temp,
        val.heartRate,
        val.respRate,
        val.systolic,
        val.spo2,
      ].some((v) => v.trim() !== "");
      if (!anyVital) {
        ctx.addIssue({
          code: "custom",
          path: ["respRate"],
          message: t("observations.errors.atLeastOne"),
        });
      }
    });
}

export type ObservationSchema = ReturnType<typeof makeObservationSchema>;
export type ObservationInput = z.infer<ObservationSchema>;
