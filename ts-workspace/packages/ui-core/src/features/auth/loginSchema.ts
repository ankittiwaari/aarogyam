import type { TFunction } from "i18next";
import { z } from "zod";
import {
  isEmail,
  isIndianMobile,
  looksLikePhone,
  normalizeMobile,
} from "../../lib/format";

export function makeLoginSchema(t: TFunction) {
  return z.object({
    identifier: z
      .string()
      .trim()
      .min(1, t("login.errors.identifierRequired"))
      .superRefine((value, ctx) => {
        if (looksLikePhone(value)) {
          if (!isIndianMobile(value)) {
            ctx.addIssue({
              code: "custom",
              message: t("login.errors.mobileFormat"),
            });
          }
        } else if (!isEmail(value)) {
          ctx.addIssue({
            code: "custom",
            message: t("login.errors.identifierFormat"),
          });
        }
      })
      .transform((value) =>
        looksLikePhone(value) ? normalizeMobile(value) : value.toLowerCase(),
      ),
    password: z
      .string()
      .min(1, t("login.errors.passwordRequired"))
      .min(8, t("login.errors.passwordTooShort")),
  });
}

export type LoginSchema = ReturnType<typeof makeLoginSchema>;
export type LoginValues = z.infer<LoginSchema>;
export type LoginInput = z.input<LoginSchema>;
