import { useTranslation } from "react-i18next";
import { StatusPill } from "../../components/ui/StatusPill";
import { LAB_STATUS_META, RADIOLOGY_STATUS_META } from "./diagnosticsStatus";
import type { LabStatus, RadiologyStatus } from "./types";

export function LabStatusBadge({ status }: { status: LabStatus }) {
  const { t } = useTranslation();
  const meta = LAB_STATUS_META[status];
  return <StatusPill kind={meta.kind} label={t(meta.labelKey)} />;
}

export function RadiologyStatusBadge({ status }: { status: RadiologyStatus }) {
  const { t } = useTranslation();
  const meta = RADIOLOGY_STATUS_META[status];
  return <StatusPill kind={meta.kind} label={t(meta.labelKey)} />;
}
