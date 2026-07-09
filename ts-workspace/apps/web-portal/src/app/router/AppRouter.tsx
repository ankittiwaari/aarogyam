import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import {
  AppShell,
  AdminDashboard,
  AppointmentSchedulerPage,
  LoginPage,
  DiagnosticsPage,
  DischargePage,
  DoctorChartPage,
  QueueManagerPage,
  BedManagementPage,
  NursingStationPage,
  ObservationCapturePage,
  PharmacyModule,
  RegistrationPage,
} from "@aarogyam/ui-core";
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
