import { useTranslation } from "react-i18next";
import { DOCTORS, type Department, type VisitType } from "../../lib/clinic";
import {
  ageFromDOB,
  formatIndianDate,
  formatIndianMobile,
  formatTimeShort,
} from "../../lib/format";
import type { RegistrationValues } from "./registrationSchema";

export type SlipPayload = {
  values: RegistrationValues;
  // Server-issued IDs we don't have yet — left as placeholders so reception
  // can hand-write them if printing happens before the backend is wired.
  uhid?: string | null;
  tokenNumber?: string | null;
  printedAt: Date;
};

type PatientSlipProps = {
  payload: SlipPayload;
};

export function PatientSlip({ payload }: PatientSlipProps) {
  const { t } = useTranslation();
  const { values, uhid, tokenNumber, printedAt } = payload;

  const doctor = DOCTORS.find((d) => d.id === values.visit.consultingDoctorId);
  const displayName = [values.honorific, values.fullName]
    .filter(Boolean)
    .join(" ");
  const ageYears = values.dob ? ageFromDOB(values.dob, printedAt) : null;
  const sexLabel = t(`registration.fields.sex.${values.sex}`);
  const visitLabel = t(
    `registration.options.visitType.${values.visit.type as VisitType}`,
  );
  const deptLabel = t(
    `registration.options.department.${values.visit.department as Department}`,
  );
  const addressFull = [
    values.addressLine1,
    values.addressLine2,
    values.city,
    values.state,
    values.pin,
  ]
    .filter(Boolean)
    .join(", ");

  const tba = t("registration.slip.tba");

  return (
    <article
      className="print-only"
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        color: "#000",
        padding: "16mm",
        boxSizing: "border-box",
      }}
    >
      <header
        style={{
          borderBottom: "2px solid #000",
          paddingBottom: "8px",
          marginBottom: "12px",
        }}
      >
        <div style={{ fontSize: "16px", fontWeight: 600 }}>
          {t("app.branch")}
        </div>
        <div style={{ fontSize: "12px" }}>{t("app.fullName")}</div>
        <div
          style={{
            marginTop: "8px",
            fontSize: "13px",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {t("registration.slip.title")}
        </div>
      </header>

      <Row label={t("registration.slip.uhid")} value={uhid ?? tba} bold />
      <Row
        label={t("registration.slip.token")}
        value={tokenNumber ?? tba}
        bold
      />
      <Row
        label={t("registration.slip.dateTime")}
        value={`${formatIndianDate(printedAt)} ${formatTimeShort(printedAt)}`}
      />

      <Divider />

      <Row label={t("registration.slip.name")} value={displayName} bold />
      <Row
        label={t("registration.slip.ageSex")}
        value={
          ageYears !== null
            ? `${ageYears}Y / ${sexLabel}${values.dobEstimated ? " (est.)" : ""}`
            : `— / ${sexLabel}`
        }
      />
      <Row
        label={t("registration.slip.mobile")}
        value={formatIndianMobile(values.mobile)}
      />

      <Divider />

      <Row label={t("registration.slip.visit")} value={visitLabel} />
      <Row label={t("registration.slip.department")} value={deptLabel} />
      <Row
        label={t("registration.slip.doctor")}
        value={doctor?.name ?? tba}
        bold
      />
      {values.visit.sourceOfReferral && (
        <Row
          label={t("registration.slip.referral")}
          value={values.visit.sourceOfReferral}
        />
      )}

      <Divider />

      <Row label={t("registration.slip.address")} value={addressFull} />

      <footer
        style={{
          marginTop: "16px",
          paddingTop: "8px",
          borderTop: "1px dashed #000",
          fontSize: "11px",
          textAlign: "center",
        }}
      >
        {t("registration.slip.note")}
      </footer>
    </article>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: "12px",
        padding: "3px 0",
        fontSize: "12px",
        lineHeight: 1.4,
      }}
    >
      <div style={{ width: "32%", color: "#444" }}>{label}</div>
      <div
        style={{
          flex: 1,
          fontWeight: bold ? 600 : 400,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div
      style={{
        borderTop: "1px solid #000",
        margin: "8px 0",
      }}
    />
  );
}
