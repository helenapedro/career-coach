import { useCallback, useEffect, useState } from "react";
import type { Mode } from "../types";
import {
  ApiError,
  NetworkError,
  authApi,
  emailFromToken,
  setUnauthorizedHandler,
  tokenStore,
} from "../services/apiClient";

const MODE_KEY = "career-coach-mode";

export interface AuthState {
  mode: Mode;
  setMode: (mode: Mode) => void;
  /** Signed-in email in Real mode, null when signed out. */
  email: string | null;
  /** True when a 401 ended the session; login screen explains. */
  sessionExpired: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

/**
 * Mode and authentication. Demo is the default so the prototype
 * opens instantly with mock data. Real mode requires email sign-in
 * against the production API; the token lives in localStorage like
 * the real frontend. A 401 from any call clears the token and
 * returns to the login screen with an explanation.
 */
export function useAuth(): AuthState {
  const [mode, setModeState] = useState<Mode>(() =>
    localStorage.getItem(MODE_KEY) === "real" ? "real" : "demo",
  );
  const [email, setEmail] = useState<string | null>(() =>
    emailFromToken(tokenStore.get()),
  );
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setEmail(null);
      setSessionExpired(true);
    });
  }, []);

  const setMode = useCallback((next: Mode) => {
    localStorage.setItem(MODE_KEY, next);
    setModeState(next);
    setSessionExpired(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await authApi.login({ email, password });
    setEmail(emailFromToken(tokenStore.get()) ?? email);
    setSessionExpired(false);
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    await authApi.register({ email, password });
    setEmail(emailFromToken(tokenStore.get()) ?? email);
    setSessionExpired(false);
  }, []);

  const logout = useCallback(() => {
    authApi.logout();
    setEmail(null);
    setSessionExpired(false);
  }, []);

  return { mode, setMode, email, sessionExpired, login, register, logout };
}

/** Maps an auth failure to a translation key plus server message. */
export function authErrorKey(error: unknown): {
  key: "auth.errorInvalid" | "auth.errorNetwork" | "auth.errorGeneric";
  message: string;
} {
  if (error instanceof NetworkError) {
    return { key: "auth.errorNetwork", message: "" };
  }
  if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
    return { key: "auth.errorInvalid", message: error.message };
  }
  return {
    key: "auth.errorGeneric",
    message: error instanceof Error ? error.message : "Unknown error",
  };
}
