import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../providers/useAuth";

// Wrap any route subtree that requires an authenticated user.
// Unauthenticated users are bounced to /login with the attempted path captured,
// so login can return them after success.
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  return <>{children}</>;
}
