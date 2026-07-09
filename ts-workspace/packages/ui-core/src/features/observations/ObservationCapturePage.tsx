import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { DensityProvider } from "../../app/providers/DensityProvider";
import { PageHeader } from "../../components/patterns/PageHeader";
import type { VitalsReading } from "../../lib/vitals";
import { PatientObservations } from "./PatientObservations";
import { makeWard, makeWardReadings } from "./ward";
import { WardRoster } from "./WardRoster";

export function ObservationCapturePage() {
  const { t } = useTranslation();
  const [ward] = useState(makeWard);
  const [readingsByPatient, setReadingsByPatient] = useState(makeWardReadings);
  const [searchParams, setSearchParams] = useSearchParams();

  const param = searchParams.get("patient");
  const selected = ward.find((p) => p.id === param) ?? ward[0];

  function selectPatient(id: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("patient", id);
        return next;
      },
      { replace: true },
    );
  }

  function saveReading(patientId: string, reading: VitalsReading) {
    setReadingsByPatient((curr) => ({
      ...curr,
      [patientId]: [reading, ...(curr[patientId] ?? [])],
    }));
  }

  return (
    <DensityProvider density="comfortable">
      <PageHeader
        title={t("observations.title")}
        subtitle={t("observations.subtitle")}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-[var(--space-section)] items-start">
        <WardRoster
          patients={ward}
          readingsByPatient={readingsByPatient}
          selectedId={selected.id}
          onSelect={selectPatient}
        />
        <PatientObservations
          key={selected.id}
          patient={selected}
          readings={readingsByPatient[selected.id] ?? []}
          onSave={(reading) => saveReading(selected.id, reading)}
        />
      </div>
    </DensityProvider>
  );
}
