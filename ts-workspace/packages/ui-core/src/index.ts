// Export Components (ui)
export * from './components/ui/Button';
export * from './components/ui/Card';
export * from './components/ui/Checkbox';
export * from './components/ui/Combobox';
export * from './components/ui/Dialog';
export * from './components/ui/Drawer';
export * from './components/ui/EmptyState';
export * from './components/ui/FormField';
export * from './components/ui/Input';
export * from './components/ui/Label';
export * from './components/ui/RadioGroup';
export * from './components/ui/Select';
export * from './components/ui/Skeleton';
export * from './components/ui/StatusPill';
export * from './components/ui/Tabs';
export * from './components/ui/Textarea';
export * from './components/ui/Toast';
export * from './components/ui/useToast';

// Export Components (patterns)
export * from './components/patterns/AppShell';
export * from './components/patterns/FormSection';
export * from './components/patterns/KpiCard';
export * from './components/patterns/LanguageSwitcher';
export * from './components/patterns/News2Badge';
export * from './components/patterns/PageHeader';
export * from './components/patterns/PatientBanner';
export * from './components/patterns/Sidebar';
export * from './components/patterns/TopBar';

// Export Features (pages)
export * from './features/dashboards/AdminDashboard';
export * from './features/appointments/AppointmentSchedulerPage';
export * from './features/auth/LoginPage';
export * from './features/diagnostics/DiagnosticsPage';
export * from './features/discharge/DischargePage';
export * from './features/emr/DoctorChartPage';
export * from './features/queue/QueueManagerPage';
export * from './features/ipd/BedManagementPage';
export * from './features/nursing/NursingStationPage';
export * from './features/observations/ObservationCapturePage';
export * from './features/pharmacy/PharmacyModule';
export * from './features/registration/RegistrationPage';

// Export Lib
export * from './lib/i18n';

// Export App (providers + router)
export * from './app/providers/AppProviders';
export * from './app/providers/AuthProvider';
export * from './app/providers/DensityProvider';
export * from './app/providers/useAuth';
export * from './app/providers/useDensity';
export * from './app/router/AppRouter';
export * from './app/router/ProtectedRoute';
export * from './app/router/PublicOnlyRoute';
