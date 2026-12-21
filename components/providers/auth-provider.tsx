"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getAccessToken, logout, refreshAccessToken } from "@/services/auth";
import { setAuthenticationFailureHandler } from "@/lib/api";
import { getCurrentUser } from "@/services/identity";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextType {
  status: AuthStatus;
  markAuthenticated: () => void;
  logout: () => Promise<void>; 
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const initialized = useRef(false);
  const authEpoch = useRef(0);

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;
    const epochAtStart = authEpoch.current;

    async function restoreSession() {
      try {
        await refreshAccessToken();
        if (authEpoch.current !== epochAtStart) return;

        await getCurrentUser();
        if (authEpoch.current !== epochAtStart) return;

        setStatus("authenticated");
      } catch {
        // Ignore stale restore failures if the user already signed in manually.
        if (authEpoch.current !== epochAtStart || getAccessToken()) return;

        setStatus("unauthenticated");
      }
    }

    restoreSession();
  }, []);

  useEffect(() => {
    setAuthenticationFailureHandler(() => {
      authEpoch.current += 1;
      setStatus("unauthenticated");
    });

    return () => {
      setAuthenticationFailureHandler(() => {});
    };
  }, []);

  return (
    <AuthContext.Provider 
        value={{ 
            status,
            markAuthenticated: () => {
              authEpoch.current += 1;
              setStatus("authenticated");
            },
            logout: async () => {
            try {
              await logout();
            } finally {
              authEpoch.current += 1;
              setStatus("unauthenticated");
            }
          },
        }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
}
