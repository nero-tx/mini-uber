import { createContext, useEffect, useState, type ReactNode } from "react";
import { authApi } from "../lib/api";
import type { Session } from "../types/auth";

export interface AuthContextValue {
  session: Session | null;
  isLoading: boolean;
  setSession: (session: Session | null) => void;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setLoading] = useState(true);

  // The cookie is httpOnly, so ask the server who we are.
  useEffect(() => {
    authApi
      .me()
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    await authApi.logout();
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{ session, isLoading, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
