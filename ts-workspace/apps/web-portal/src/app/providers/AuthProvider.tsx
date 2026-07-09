import { useCallback, useState, type ReactNode } from "react";
import { AuthContext, type AuthUser } from "./useAuth";

const STORAGE_KEY = "hms.auth";

function readPersisted(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && typeof parsed.identifier === "string") return parsed;
  } catch {
    // Fall through: corrupted storage → treat as signed-out.
  }
  return null;
}

function persist(user: AuthUser | null) {
  if (typeof window === "undefined") return;
  if (user) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  else window.localStorage.removeItem(STORAGE_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readPersisted());

  const login = useCallback((next: AuthUser) => {
    persist(next);
    setUser(next);
  }, []);

  const logout = useCallback(() => {
    persist(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: user !== null, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
