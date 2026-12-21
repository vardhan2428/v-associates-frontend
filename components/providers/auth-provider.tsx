"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { logout, refreshAccessToken } from "@/services/auth";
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

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    async function restoreSession() {
      try {
        await refreshAccessToken();
        await getCurrentUser();

        setStatus("authenticated");
      } catch {
        setStatus("unauthenticated");
      }
    }

    restoreSession();
  }, []);

  useEffect(() => {
    setAuthenticationFailureHandler(() => {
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
            markAuthenticated: ()=>setStatus("authenticated"),
            logout: async () => {
            try {
              await logout();
            } finally {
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
