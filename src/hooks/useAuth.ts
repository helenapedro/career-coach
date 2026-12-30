import { useCallback, useEffect, useRef, useState } from "react";
import type { Mode } from "../types";
import {
  ApiError,
  NetworkError,
  authApi,
  emailFromToken,
  setUnauthorizedHandler,
} from "../services/apiClient";
import { tokenStore } from "../services/tokenStore";

const MODE_KEY = "career-coach-mode";

export interface AuthState {
  mode: Mode;
  setMode: (mode: Mode) => void;
  /** Signed-in email in Real mode, null when signed out. */
  email: string | null;
  /**
   * Changes when the app must forget everything it holds: on sign-out,
   * and when a different account signs in. An expired session keeps
   * it, so the same person gets their unfinished work back.
   */
  accountEpoch: number;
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
    emailFromToken(tokenStore.sync().token),
  );
  const [sessionExpired, setSessionExpired] = useState(false);
  const [accountEpoch, setAccountEpoch] = useState(0);
  // Signed-in account now, and the last one whose state is still held.
  const emailRef = useRef(email);
  emailRef.current = email;
  const heldAccountRef = useRef(email);

  const expire = useCallback(() => {
    // A wrong password, or a call that outlived a sign-out, is not
    // an expired session.
    if (emailRef.current === null) return;
    setEmail(null);
    setSessionExpired(true);
  }, []);

  const forget = useCallback(() => {
    heldAccountRef.current = null;
    setAccountEpoch((epoch) => epoch + 1);
    setEmail(null);
    setSessionExpired(false);
  }, []);

  useEffect(() => setUnauthorizedHandler(expire), [expire]);

  const enter = useCallback((typedEmail: string) => {
    const account = emailFromToken(tokenStore.get()) ?? typedEmail;
    if (heldAccountRef.current !== null && heldAccountRef.current !== account)
      setAccountEpoch((epoch) => epoch + 1);
    heldAccountRef.current = account;
    setEmail(account);
    setSessionExpired(false);
  }, []);

  // Follow sign-ins and sign-outs made in other tabs. Focus covers a
  // storage event missed while this tab was frozen.
  useEffect(() => {
    const follow = () => {
      const { token, changed, signedOut } = tokenStore.sync();
      if (signedOut) forget();
      if (!changed) return;
      const account = emailFromToken(token);
      if (account) enter(account);
      else if (!signedOut) expire();
    };
    window.addEventListener("storage", follow);
    window.addEventListener("focus", follow);
    return () => {
      window.removeEventListener("storage", follow);
      window.removeEventListener("focus", follow);
    };
  }, [enter, expire, forget]);

  const setMode = useCallback((next: Mode) => {
    localStorage.setItem(MODE_KEY, next);
    setModeState(next);
    setSessionExpired(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await authApi.login({ email, password });
    enter(email);
  }, [enter]);

  const register = useCallback(async (email: string, password: string) => {
    await authApi.register({ email, password });
    enter(email);
  }, [enter]);

  const logout = useCallback(() => {
    authApi.logout();
    forget();
  }, [forget]);

  return {
    mode,
    setMode,
    email,
    accountEpoch,
    sessionExpired,
    login,
    register,
    logout,
  };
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
