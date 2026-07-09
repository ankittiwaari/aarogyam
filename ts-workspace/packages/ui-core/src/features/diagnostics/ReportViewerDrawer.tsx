import { useTranslation } from "react-i18next";
import { Drawer } from "../../components/ui/Drawer";
import { DiagnosticReportViewer } from "./DiagnosticReportViewer";

// Hosts the embeddable report viewer in a side drawer so a report can be read
// without leaving the worklist (detail-view: quick-look from a list). The viewer
// itself stays presentation-only; the drawer supplies the surface.
export function ReportViewerDrawer({
  reportId,
  onClose,
}: {
  reportId: string | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Drawer
      open={reportId !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t("diagnostics.viewer.drawerTitle")}
      size="xl"
    >
      {reportId !== null && <DiagnosticReportViewer key={reportId} reportId={reportId} />}
    </Drawer>
  );
}
