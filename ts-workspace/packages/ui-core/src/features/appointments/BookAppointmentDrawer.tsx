import { zodResolver } from "@hookform/resolvers/zod";
import { Phone } from "lucide-react";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Drawer } from "../../components/ui/Drawer";
import { FormField } from "../../components/ui/FormField";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { VISIT_TYPES, type Doctor } from "../../lib/clinic";
import { formatIndianDate } from "../../lib/format";
import {
  makeBookingSchema,
  type BookingInput,
  type BookingValues,
} from "./bookingSchema";
import { slotRangeLabel } from "./scheduleSlots";

export type BookingContext = {
  doctor: Doctor;
  slot: string;
  date: Date;
};

type BookAppointmentDrawerProps = {
  context: BookingContext | null;
  onClose: () => void;
  onBook: (context: BookingContext, values: BookingValues) => void;
};

const EMPTY: BookingInput = {
  patientName: "",
  mobile: "",
  mrn: "",
  visitType: "",
  note: "",
};

// Quick-create from the board → drawer hosting the booking form, so the
// scheduler stays visible behind it (dialogs-and-overlays skill). Doctor / slot
// / date are fixed context shown read-only; only patient details are entered.
// The inner form is keyed per cell so it remounts clean for each slot (no reset
// effect needed).
export function BookAppointmentDrawer({
  context,
  onClose,
  onBook,
}: BookAppointmentDrawerProps) {
  const { t } = useTranslation();
  const formId = useId();
  const cellKey = context ? `${context.doctor.id}|${context.slot}` : "none";

  return (
    <Drawer
      open={context != null}
      onOpenChange={(open) => !open && onClose()}
      size="md"
      title={t("appointments.book.title")}
      description={context?.doctor.name}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t("appointments.book.cancel")}
          </Button>
          <Button variant="primary" type="submit" form={formId}>
            {t("appointments.book.submit")}
          </Button>
        </>
      }
    >
      {context && (
        <BookingForm
          key={cellKey}
          formId={formId}
          context={context}
          onBook={onBook}
          onClose={onClose}
        />
      )}
    </Drawer>
  );
}

type BookingFormProps = {
  formId: string;
  context: BookingContext;
  onBook: (context: BookingContext, values: BookingValues) => void;
  onClose: () => void;
};

function BookingForm({ formId, context, onBook, onClose }: BookingFormProps) {
  const { t } = useTranslation();
  const schema = makeBookingSchema(t);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingInput, unknown, BookingValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: EMPTY,
  });

  function submit(values: BookingValues) {
    setSubmitError(null);
    try {
      onBook(context, values);
      onClose();
    } catch {
      setSubmitError(t("appointments.book.errors.submitFailed"));
    }
  }

  const errorCount = Object.keys(errors).length;

  return (
    <form
      id={formId}
      noValidate
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-[var(--space-field)]"
    >
      {/* Fixed context for the slot being booked. */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] p-3 text-[length:var(--font-size-sm)]">
        <ContextItem
          label={t("appointments.book.context.doctor")}
          value={context.doctor.name}
        />
        <ContextItem
          label={t("appointments.book.context.department")}
          value={t(`registration.options.department.${context.doctor.department}`)}
        />
        <ContextItem
          label={t("appointments.book.context.date")}
          value={formatIndianDate(context.date)}
        />
        <ContextItem
          label={t("appointments.book.context.time")}
          value={slotRangeLabel(context.slot)}
        />
      </dl>

      <div className="flex items-center justify-between gap-3">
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
            {t("appointments.book.errors.summary", { count: errorCount })}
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

      <FormField
        label={t("appointments.book.fields.patientName")}
        required
        error={errors.patientName?.message}
      >
        {({ id, invalid, describedBy }) => (
          <Input
            id={id}
            autoFocus
            autoComplete="name"
            placeholder={t("appointments.book.fields.patientNamePlaceholder")}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            {...register("patientName")}
          />
        )}
      </FormField>

      <div className="grid grid-cols-1 gap-x-4 gap-y-[var(--space-field)] sm:grid-cols-2">
        <FormField
          label={t("appointments.book.fields.mobile")}
          required
          error={errors.mobile?.message}
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="98765 43210"
              leadingIcon={<Phone className="h-[var(--icon)] w-[var(--icon)]" />}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("mobile")}
            />
          )}
        </FormField>

        <FormField
          label={t("appointments.book.fields.mrn")}
          hint={t("appointments.book.fields.mrnHint")}
          error={errors.mrn?.message}
        >
          {({ id, invalid, describedBy }) => (
            <Input
              id={id}
              placeholder="100482"
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              {...register("mrn")}
            />
          )}
        </FormField>
      </div>

      <FormField
        label={t("appointments.book.fields.visitType")}
        required
        error={errors.visitType?.message}
      >
        {({ id, invalid, describedBy }) => (
          <Select
            id={id}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            defaultValue=""
            {...register("visitType")}
          >
            <option value="" disabled>
              {t("registration.fields.visitType.placeholder")}
            </option>
            {VISIT_TYPES.map((vt) => (
              <option key={vt} value={vt}>
                {t(`registration.options.visitType.${vt}`)}
              </option>
            ))}
          </Select>
        )}
      </FormField>

      <FormField
        label={t("appointments.book.fields.note")}
        error={errors.note?.message}
      >
        {({ id, invalid, describedBy }) => (
          <Textarea
            id={id}
            rows={2}
            placeholder={t("appointments.book.fields.notePlaceholder")}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            {...register("note")}
          />
        )}
      </FormField>
    </form>
  );
}

function ContextItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
        {label}
      </dt>
      <dd className="font-[var(--fw-medium)] text-[var(--color-text)]">
        {value}
      </dd>
    </div>
  );
}
