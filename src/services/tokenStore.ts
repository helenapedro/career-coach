const TOKEN_KEY = "career-coach-token";
/** Changes on each deliberate sign-out, so other tabs forget too. */
const SIGN_OUT_KEY = "career-coach-sign-out";

/**
 * The sign-in token. localStorage carries it across reloads and tabs,
 * but calls use the copy in this tab's memory. Otherwise a sign-in in
 * another tab would make this one act for an account it is not showing.
 * This tab changes account only through sync, together with the screen.
 */
let token = localStorage.getItem(TOKEN_KEY);
let seenSignOut = localStorage.getItem(SIGN_OUT_KEY);

const ownsStoredToken = () =>
  token !== null && localStorage.getItem(TOKEN_KEY) === token;

export const tokenStore = {
  get: () => token,

  set(next: string): void {
    token = next;
    localStorage.setItem(TOKEN_KEY, next);
  },

  /** Drops this tab's token. A newer one from another tab stays. */
  clear(): void {
    if (ownsStoredToken()) localStorage.removeItem(TOKEN_KEY);
    token = null;
  },

  /** A deliberate sign-out, which the other tabs follow. */
  signOut(): void {
    if (ownsStoredToken()) {
      seenSignOut = crypto.randomUUID();
      localStorage.setItem(SIGN_OUT_KEY, seenSignOut);
    }
    tokenStore.clear();
  },

  /**
   * Catches up with the other tabs. It compares state instead of
   * reading events, so late, merged, or missed events are all fine.
   */
  sync(): { token: string | null; changed: boolean; signedOut: boolean } {
    const stored = localStorage.getItem(TOKEN_KEY);
    const signOut = localStorage.getItem(SIGN_OUT_KEY);
    const changed = stored !== token;
    const signedOut = signOut !== null && signOut !== seenSignOut;
    token = stored;
    seenSignOut = signOut;
    return { token, changed, signedOut };
  },
};
