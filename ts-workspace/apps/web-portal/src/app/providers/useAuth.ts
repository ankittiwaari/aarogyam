import { createContext, useContext } from "react";

export type AuthUser = {
  // Normalized identifier (email lowercased, or 10-digit mobile)
  identifier: string;
  // "email" or "mobile" — useful for display formatting later
  channel: "email" | "mobile";
};

export type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
