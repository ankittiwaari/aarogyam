import { createContext, useContext, type ReactNode } from "react";

// Toast context + hook live here (separate from the provider component) so the
// component file can export only components (react-refresh constraint), mirroring
// the DensityProvider/useDensity split.

export type ToastVariant = "success" | "info" | "error";

export type ToastInput = {
  title: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  // Optional leading icon override (defaults per variant).
  icon?: ReactNode;
};

export type ToastContextValue = { showToast: (toast: ToastInput) => void };

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a <ToastProvider>");
  return ctx;
}
