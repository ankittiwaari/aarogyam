import { zodResolver } from "@hookform/resolvers/zod";
import { AtSign, Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { FormField } from "../../components/ui/FormField";
import { Input } from "../../components/ui/Input";
import {
  makeLoginSchema,
  type LoginInput,
  type LoginValues,
} from "./loginSchema";

type LoginFormProps = {
  onSubmit?: (values: LoginValues) => Promise<void> | void;
};

export function LoginForm({ onSubmit }: LoginFormProps) {
  const { t } = useTranslation();
  const schema = makeLoginSchema(t);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginInput, unknown, LoginValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { identifier: "", password: "" },
  });
  const [showPassword, setShowPassword] = useState(false);

  async function submit(values: LoginValues) {
    try {
      await onSubmit?.(values);
    } catch {
      setError("root", { type: "submit", message: t("login.submitFailed") });
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-[var(--space-section)]"
    >
      <p
        className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]"
        aria-hidden
      >
        <span className="text-[var(--color-danger)]">*</span>{" "}
        {t("common.required")}
      </p>

      {errors.root?.message && (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-subtle)] px-3 py-2 text-[length:var(--font-size-sm)] text-[var(--color-danger)]"
        >
          {errors.root.message}
        </div>
      )}

      <div className="flex flex-col gap-[var(--space-field)]">
        <FormField
          label={t("login.identifier.label")}
          required
          hint={t("login.identifier.hint")}
          error={errors.identifier?.message}
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              type="text"
              autoComplete="username"
              autoFocus
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={t("login.identifier.placeholder")}
              leadingIcon={
                <AtSign className="w-[var(--icon)] h-[var(--icon)]" />
              }
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("identifier")}
            />
          )}
        </FormField>

        <FormField
          label={t("login.password.label")}
          required
          error={errors.password?.message}
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder={t("login.password.placeholder")}
              leadingIcon={
                <Lock className="w-[var(--icon)] h-[var(--icon)]" />
              }
              trailingSlot={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={
                    showPassword
                      ? t("common.hidePassword")
                      : t("common.showPassword")
                  }
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff
                      aria-hidden
                      className="w-[var(--icon)] h-[var(--icon)]"
                    />
                  ) : (
                    <Eye
                      aria-hidden
                      className="w-[var(--icon)] h-[var(--icon)]"
                    />
                  )}
                </Button>
              }
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("password")}
            />
          )}
        </FormField>
      </div>

      <div className="flex items-center justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            /* TODO: wire password recovery route */
          }}
        >
          {t("common.forgotPassword")}
        </Button>
      </div>

      <Button
        type="submit"
        variant="primary"
        fullWidth
        isLoading={isSubmitting}
        loadingLabel={t("common.signingIn")}
      >
        {t("common.signIn")}
      </Button>
    </form>
  );
}
