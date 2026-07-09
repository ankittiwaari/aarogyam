import { zodResolver } from "@hookform/resolvers/zod";
import {
  Calendar,
  CreditCard,
  Mail,
  Phone,
  Printer,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import type { BaseSyntheticEvent, ChangeEvent } from "react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { FormField } from "../../components/ui/FormField";
import { Input } from "../../components/ui/Input";
import {
  RadioGroup,
  type RadioOption,
} from "../../components/ui/RadioGroup";
import { Select } from "../../components/ui/Select";
import { FormSection } from "../../components/patterns/FormSection";
import {
  DEPARTMENTS,
  PAYMENT_CATEGORIES,
  VISIT_TYPES,
  doctorsForDepartment,
  payerFieldsApply,
  type Department,
  type PaymentCategory,
} from "../../lib/clinic";
import { BLOOD_GROUPS, HONORIFICS, INDIAN_STATES_UTS } from "../../lib/india";
import {
  DOB_MODES,
  SEX_VALUES,
  makeRegistrationSchema,
  type DobMode,
  type RegistrationInput,
  type RegistrationValues,
  type Sex,
} from "./registrationSchema";

export type RegistrationSubmitMode = "save" | "saveAndAnother" | "saveAndPrint";

type RegistrationFormProps = {
  onSubmit: (
    values: RegistrationValues,
    mode: RegistrationSubmitMode,
  ) => Promise<void> | void;
  onCancel?: () => void;
};

export function RegistrationForm({ onSubmit, onCancel }: RegistrationFormProps) {
  const { t } = useTranslation();
  const schema = makeRegistrationSchema(t);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationInput, unknown, RegistrationValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      honorific: "",
      fullName: "",
      sex: "",
      dobMode: "dob",
      dob: "",
      ageYears: "",
      bloodGroup: "",
      mobile: "",
      altMobile: "",
      email: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      pin: "",
      visitType: "",
      department: "",
      consultingDoctor: "",
      sourceOfReferral: "",
      paymentCategory: "",
      payerName: "",
      policyMemberId: "",
      aadhaar: "",
      abha: "",
    },
  });

  const dobMode = useWatch({ control, name: "dobMode" });
  const department = useWatch({ control, name: "department" });
  const paymentCategory = useWatch({ control, name: "paymentCategory" });
  const errorCount = Object.keys(errors).length;
  const doctorOptions = doctorsForDepartment(
    (department as Department | "" | undefined) || "",
  );
  const showPayerFields = payerFieldsApply(
    paymentCategory as PaymentCategory | "" | undefined,
  );

  const sexOptions: RadioOption<Sex>[] = SEX_VALUES.map((v) => ({
    value: v,
    label: t(`registration.fields.sex.${v}`),
  }));

  const dobModeOptions: RadioOption<DobMode>[] = DOB_MODES.map((v) => ({
    value: v,
    label: t(`registration.fields.dobMode.${v}`),
  }));

  async function submit(
    values: RegistrationValues,
    event?: BaseSyntheticEvent,
  ) {
    setSubmitError(null);
    const submitter = (event?.nativeEvent as SubmitEvent | undefined)
      ?.submitter as HTMLButtonElement | null | undefined;
    const action = submitter?.dataset.action;
    const mode: RegistrationSubmitMode =
      action === "saveAndAnother"
        ? "saveAndAnother"
        : action === "saveAndPrint"
          ? "saveAndPrint"
          : "save";
    try {
      await onSubmit(values, mode);
      if (mode === "saveAndAnother") {
        reset();
      }
    } catch {
      setSubmitError(t("registration.errors.submitFailed"));
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-[var(--space-section)]"
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p
          className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]"
          aria-hidden
        >
          <span className="text-[var(--color-danger)]">*</span>{" "}
          {t("common.required")}
        </p>
        {errorCount > 0 && (
          <p
            role="status"
            className="text-[length:var(--font-size-xs)] text-[var(--color-danger)]"
          >
            {t("registration.errors.summary", { count: errorCount })}
          </p>
        )}
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-subtle)] px-3 py-2 text-[length:var(--font-size-sm)] text-[var(--color-danger)]"
        >
          {submitError}
        </div>
      )}

      <FormSection
        title={t("registration.sections.identity.title")}
        description={t("registration.sections.identity.description")}
      >
        <FormField
          label={t("registration.fields.honorific.label")}
          className="sm:col-span-2"
        >
          {({ id }) => (
            <Select id={id} {...register("honorific")}>
              <option value="">{t("registration.placeholder.select")}</option>
              {HONORIFICS.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField
          label={t("registration.fields.fullName.label")}
          required
          error={errors.fullName?.message}
          className="sm:col-span-6"
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              placeholder={t("registration.fields.fullName.placeholder")}
              autoComplete="name"
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("fullName")}
            />
          )}
        </FormField>

        <FormField
          label={t("registration.fields.sex.label")}
          required
          error={errors.sex?.message}
          className="sm:col-span-4"
        >
          {({ invalid, describedBy }) => (
            <Controller
              control={control}
              name="sex"
              render={({ field }) => (
                <RadioGroup<Sex>
                  name={field.name}
                  value={field.value as Sex | undefined}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  options={sexOptions}
                  invalid={invalid}
                  describedBy={describedBy}
                />
              )}
            />
          )}
        </FormField>

        <FormField
          label={t("registration.fields.dobMode.label")}
          required
          className="sm:col-span-4"
        >
          {() => (
            <Controller
              control={control}
              name="dobMode"
              render={({ field }) => (
                <RadioGroup<DobMode>
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  options={dobModeOptions}
                />
              )}
            />
          )}
        </FormField>

        {dobMode === "dob" ? (
          <FormField
            label={t("registration.fields.dob.label")}
            required
            hint={t("registration.fields.dob.placeholder")}
            error={errors.dob?.message}
            className="sm:col-span-4"
          >
            {({ id, invalid, describedBy }) => (
              <Input
                id={id}
                inputMode="numeric"
                autoComplete="bday"
                placeholder={t("registration.fields.dob.placeholder")}
                leadingIcon={
                  <Calendar className="w-[var(--icon)] h-[var(--icon)]" />
                }
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                {...register("dob")}
              />
            )}
          </FormField>
        ) : (
          <FormField
            label={t("registration.fields.age.label")}
            required
            hint={t("registration.fields.dob.estimatedNote")}
            error={errors.ageYears?.message}
            className="sm:col-span-4"
          >
            {({ id, invalid, describedBy }) => (
              <Input
                id={id}
                type="number"
                inputMode="numeric"
                min={0}
                max={150}
                placeholder="0"
                trailingSlot={
                  <span className="pr-3 text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                    {t("registration.fields.age.unit")}
                  </span>
                }
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                {...register("ageYears")}
              />
            )}
          </FormField>
        )}

        <FormField
          label={t("registration.fields.bloodGroup.label")}
          className="sm:col-span-4"
        >
          {({ id }) => (
            <Select id={id} {...register("bloodGroup")}>
              <option value="">{t("registration.placeholder.select")}</option>
              {BLOOD_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      </FormSection>

      <FormSection
        title={t("registration.sections.contact.title")}
        description={t("registration.sections.contact.description")}
      >
        <FormField
          label={t("registration.fields.mobile.label")}
          required
          error={errors.mobile?.message}
          className="sm:col-span-4"
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="98765 43210"
              leadingIcon={
                <Phone className="w-[var(--icon)] h-[var(--icon)]" />
              }
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("mobile")}
            />
          )}
        </FormField>

        <FormField
          label={t("registration.fields.altMobile.label")}
          error={errors.altMobile?.message}
          className="sm:col-span-4"
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              type="tel"
              inputMode="numeric"
              placeholder="98765 43210"
              leadingIcon={
                <Phone className="w-[var(--icon)] h-[var(--icon)]" />
              }
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("altMobile")}
            />
          )}
        </FormField>

        <FormField
          label={t("registration.fields.email.label")}
          error={errors.email?.message}
          className="sm:col-span-4"
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="name@example.com"
              leadingIcon={
                <Mail className="w-[var(--icon)] h-[var(--icon)]" />
              }
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("email")}
            />
          )}
        </FormField>

        <FormField
          label={t("registration.fields.addressLine1.label")}
          required
          error={errors.addressLine1?.message}
          className="sm:col-span-12"
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              autoComplete="address-line1"
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("addressLine1")}
            />
          )}
        </FormField>

        <FormField
          label={t("registration.fields.addressLine2.label")}
          className="sm:col-span-12"
        >
          {({ id }) => (
            <Input
              id={id}
              autoComplete="address-line2"
              {...register("addressLine2")}
            />
          )}
        </FormField>

        <FormField
          label={t("registration.fields.city.label")}
          required
          error={errors.city?.message}
          className="sm:col-span-4"
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              autoComplete="address-level2"
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("city")}
            />
          )}
        </FormField>

        <FormField
          label={t("registration.fields.state.label")}
          required
          error={errors.state?.message}
          className="sm:col-span-5"
        >
          {({ id, invalid, describedBy }) => (
            <Select
              id={id}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("state")}
            >
              <option value="">
                {t("registration.fields.state.placeholder")}
              </option>
              {INDIAN_STATES_UTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField
          label={t("registration.fields.pin.label")}
          required
          error={errors.pin?.message}
          className="sm:col-span-3"
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={6}
              placeholder="560001"
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("pin")}
            />
          )}
        </FormField>
      </FormSection>

      <FormSection
        title={t("registration.sections.visit.title")}
        description={t("registration.sections.visit.description")}
      >
        <FormField
          label={t("registration.fields.visitType.label")}
          required
          error={errors.visitType?.message}
          className="sm:col-span-4"
        >
          {({ id, invalid, describedBy }) => (
            <Select
              id={id}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("visitType")}
            >
              <option value="">
                {t("registration.fields.visitType.placeholder")}
              </option>
              {VISIT_TYPES.map((v) => (
                <option key={v} value={v}>
                  {t(`registration.options.visitType.${v}`)}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField
          label={t("registration.fields.department.label")}
          required
          error={errors.department?.message}
          className="sm:col-span-4"
        >
          {({ id, invalid, describedBy }) => {
            const reg = register("department");
            return (
              <Select
                id={id}
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                {...reg}
                onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                  reg.onChange(e);
                  // Doctor depends on department — clear stale selection so the
                  // schema's mismatch guard never trips silently.
                  setValue("consultingDoctor", "", {
                    shouldValidate: false,
                    shouldDirty: true,
                  });
                }}
              >
                <option value="">
                  {t("registration.fields.department.placeholder")}
                </option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {t(`registration.options.department.${d}`)}
                  </option>
                ))}
              </Select>
            );
          }}
        </FormField>

        <FormField
          label={t("registration.fields.consultingDoctor.label")}
          required
          hint={
            department
              ? undefined
              : t("registration.fields.consultingDoctor.selectDepartmentFirst")
          }
          error={errors.consultingDoctor?.message}
          className="sm:col-span-4"
        >
          {({ id, invalid, describedBy }) => (
            <Select
              id={id}
              disabled={!department}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("consultingDoctor")}
            >
              <option value="">
                {t("registration.fields.consultingDoctor.placeholder")}
              </option>
              {doctorOptions.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        <FormField
          label={t("registration.fields.sourceOfReferral.label")}
          hint={t("registration.fields.sourceOfReferral.hint")}
          className="sm:col-span-12"
        >
          {({ id }) => (
            <Input
              id={id}
              leadingIcon={
                <Stethoscope className="w-[var(--icon)] h-[var(--icon)]" />
              }
              {...register("sourceOfReferral")}
            />
          )}
        </FormField>
      </FormSection>

      <FormSection
        title={t("registration.sections.payer.title")}
        description={t("registration.sections.payer.description")}
      >
        <FormField
          label={t("registration.fields.paymentCategory.label")}
          required
          error={errors.paymentCategory?.message}
          className={showPayerFields ? "sm:col-span-4" : "sm:col-span-12"}
        >
          {({ id, invalid, describedBy }) => {
            const reg = register("paymentCategory");
            return (
              <Select
                id={id}
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                {...reg}
                onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                  reg.onChange(e);
                  // Drop payer entries when the user moves back to cash so they
                  // don't get re-submitted later.
                  if (!payerFieldsApply(e.target.value as PaymentCategory)) {
                    setValue("payerName", "", { shouldValidate: false });
                    setValue("policyMemberId", "", { shouldValidate: false });
                  }
                }}
              >
                <option value="">
                  {t("registration.fields.paymentCategory.placeholder")}
                </option>
                {PAYMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t(`registration.options.paymentCategory.${c}`)}
                  </option>
                ))}
              </Select>
            );
          }}
        </FormField>

        {showPayerFields && (
          <>
            <FormField
              label={t("registration.fields.payerName.label")}
              required
              hint={t("registration.fields.payerName.hint")}
              error={errors.payerName?.message}
              className="sm:col-span-4"
            >
              {({ id, invalid, describedBy }) => (
                <Input
                  id={id}
                  leadingIcon={
                    <CreditCard className="w-[var(--icon)] h-[var(--icon)]" />
                  }
                  aria-invalid={invalid || undefined}
                  aria-describedby={describedBy}
                  {...register("payerName")}
                />
              )}
            </FormField>

            <FormField
              label={t("registration.fields.policyMemberId.label")}
              required
              error={errors.policyMemberId?.message}
              className="sm:col-span-4"
            >
              {({ id, invalid, describedBy }) => (
                <Input
                  id={id}
                  aria-invalid={invalid || undefined}
                  aria-describedby={describedBy}
                  {...register("policyMemberId")}
                />
              )}
            </FormField>
          </>
        )}
      </FormSection>

      <FormSection
        title={t("registration.sections.identifiers.title")}
        description={t("registration.sections.identifiers.description")}
      >
        <FormField
          label={t("registration.fields.aadhaar.label")}
          hint={t("registration.fields.aadhaar.hint")}
          error={errors.aadhaar?.message}
          className="sm:col-span-6"
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              inputMode="numeric"
              maxLength={14}
              placeholder="1234 5678 9012"
              leadingIcon={
                <ShieldCheck className="w-[var(--icon)] h-[var(--icon)]" />
              }
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("aadhaar")}
            />
          )}
        </FormField>

        <FormField
          label={t("registration.fields.abha.label")}
          hint={t("registration.fields.abha.hint")}
          error={errors.abha?.message}
          className="sm:col-span-6"
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              placeholder="12-3456-7890-1234"
              leadingIcon={
                <ShieldCheck className="w-[var(--icon)] h-[var(--icon)]" />
              }
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("abha")}
            />
          )}
        </FormField>
      </FormSection>

      <footer className="sticky bottom-0 z-[var(--z-sticky)] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-md)] px-4 py-3 flex items-center justify-end gap-2 flex-wrap">
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            {t("registration.actions.cancel")}
          </Button>
        )}
        <Button
          type="submit"
          variant="secondary"
          data-action="saveAndAnother"
          disabled={isSubmitting}
        >
          {t("registration.actions.saveAndAnother")}
        </Button>
        <Button
          type="submit"
          variant="secondary"
          data-action="saveAndPrint"
          disabled={isSubmitting}
          leadingIcon={
            <Printer className="w-[var(--icon)] h-[var(--icon)]" />
          }
        >
          {t("registration.actions.saveAndPrint")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          data-action="save"
          isLoading={isSubmitting}
        >
          {t("registration.actions.save")}
        </Button>
      </footer>
    </form>
  );
}
