import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../providers/useAuth";

// Wrap routes that should NOT show to an already-signed-in user (e.g., /login).
export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
}
