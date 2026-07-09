import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { AppShell } from "../../components/patterns/AppShell";
import { AdminDashboard } from "../../features/dashboards/AdminDashboard";
import { AppointmentSchedulerPage } from "../../features/appointments/AppointmentSchedulerPage";
import { LoginPage } from "../../features/auth/LoginPage";
import { DiagnosticsPage } from "../../features/diagnostics/DiagnosticsPage";
import { DischargePage } from "../../features/discharge/DischargePage";
import { DoctorChartPage } from "../../features/emr/DoctorChartPage";
import { QueueManagerPage } from "../../features/queue/QueueManagerPage";
import { BedManagementPage } from "../../features/ipd/BedManagementPage";
import { NursingStationPage } from "../../features/nursing/NursingStationPage";
import { ObservationCapturePage } from "../../features/observations/ObservationCapturePage";
import { PharmacyModule } from "../../features/pharmacy/PharmacyModule";
import { RegistrationPage } from "../../features/registration/RegistrationPage";
import { ProtectedRoute } from "./ProtectedRoute";
import { PublicOnlyRoute } from "./PublicOnlyRoute";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="registration" element={<RegistrationPage />} />
          <Route path="appointments" element={<AppointmentSchedulerPage />} />
          <Route path="queue" element={<QueueManagerPage />} />
          <Route path="ipd" element={<BedManagementPage />} />
          <Route path="nursing" element={<NursingStationPage />} />
          <Route path="observations" element={<ObservationCapturePage />} />
          <Route path="diagnostics" element={<DiagnosticsPage />} />
          <Route path="emr" element={<DoctorChartPage />} />
          <Route path="discharge" element={<DischargePage />} />
          <Route path="pharmacy" element={<PharmacyModule />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
