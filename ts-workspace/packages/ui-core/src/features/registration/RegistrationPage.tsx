import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { PageHeader } from "../../components/patterns/PageHeader";
import { PatientSlip, type SlipPayload } from "./PatientSlip";
import { RegistrationForm } from "./RegistrationForm";

export function RegistrationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [slip, setSlip] = useState<SlipPayload | null>(null);

  // Fire window.print() after the slip has been committed to the DOM. The
  // identity of `slip` changes on every Save & print, so consecutive prints
  // re-trigger this effect.
  useEffect(() => {
    if (!slip) return;
    window.print();
  }, [slip]);

  return (
    // OPD reception is high-volume entry per §4 → compact density.
    <DensityProvider density="compact">
      <PageHeader
        title={t("registration.title")}
        subtitle={t("registration.subtitle")}
      />
      <RegistrationForm
        onSubmit={(values, mode) => {
          // TODO: POST /api/patients. The schema's transform already normalizes
          // identifiers + derives dobEstimated; the payload is ready to send.
          console.log("registration:save", { mode, values });
          if (mode === "saveAndPrint") {
            // UHID/token will come from the server response; left null for now
            // so the slip prints with "to be assigned" placeholders.
            setSlip({
              values,
              uhid: null,
              tokenNumber: null,
              printedAt: new Date(),
            });
            return;
          }
          if (mode === "save") {
            navigate("/");
          }
        }}
        onCancel={() => navigate("/")}
      />
      {slip && <PatientSlip payload={slip} />}
    </DensityProvider>
  );
}
