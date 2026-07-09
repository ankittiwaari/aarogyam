import type { TFunction } from "i18next";
import { z } from "zod";

// Result entry values arrive as input strings keyed by analyte id. A result
// submitted for verification must be complete — every analyte requires a
// non-negative numeric value. A record schema (uniform per-field rule) keeps the
// inferred type a clean Record<string, string> for react-hook-form.
export type ResultEntryValues = Record<string, string>;

export function makeResultEntrySchema(t: TFunction) {
  const field = z.string().superRefine((v, ctx) => {
    const s = v.trim();
    if (s === "") {
      ctx.addIssue({ code: "custom", message: t("diagnostics.lab.entry.errors.required") });
      return;
    }
    const n = Number(s);
    if (!Number.isFinite(n) || n < 0) {
      ctx.addIssue({ code: "custom", message: t("diagnostics.lab.entry.errors.invalid") });
    }
  });

  return z.record(z.string(), field);
}
