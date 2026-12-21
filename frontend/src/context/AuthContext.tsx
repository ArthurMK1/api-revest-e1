import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AuthSession, User } from "../types";
import { setAuthToken, setUnauthorizedHandler } from "../services/apiClient";
import {
  loginRequest,
  registerRequest,
  type LoginPayload,
  type RegisterPayload,
} from "../services/authService";
import { useToast } from "./ToastContext";

const STORAGE_KEY = "revest_auth";

interface AuthContextValue {
  session: AuthSession | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthSession>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: (reason?: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadStoredSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed?.token && parsed?.user?.email) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [session, setSession] = useState<AuthSession | null>(() => {
    const stored = loadStoredSession();
    setAuthToken(stored?.token ?? null);
    return stored;
  });

  const logout = useCallback(
    (reason?: string) => {
      setSession(null);
      setAuthToken(null);
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignora falhas de armazenamento local
      }
      if (reason) {
        showToast(reason, "error");
      }
    },
    [showToast]
  );

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout("Sua sessão expirou. Entre novamente para continuar.");
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, [logout]);

  const login = useCallback(async (payload: LoginPayload) => {
    const nextSession = await loginRequest(payload);
    setSession(nextSession);
    setAuthToken(nextSession.token);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    } catch {
      // Ignora falhas de armazenamento local
    }
    return nextSession;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    return registerRequest(payload);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.token),
      login,
      register,
      logout,
    }),
    [session, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
