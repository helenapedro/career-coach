import { useState, type FormEvent } from "react";
import { Compass, ShieldCheck } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { authErrorKey } from "../hooks/useAuth";

interface LoginPageProps {
  sessionExpired: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (email: string, password: string) => Promise<void>;
}

/**
 * Email sign-in for Real mode. Google sign-in does not work on
 * localhost, so this is email and password only, against the same
 * /api/auth endpoints the production frontend uses.
 */
export function LoginPage({
  sessionExpired,
  onLogin,
  onRegister,
}: LoginPageProps) {
  const { t } = useLanguage();
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !email.trim() || !password) return;
    setBusy(true);
    setError(null);
    try {
      if (registering) await onRegister(email.trim(), password);
      else await onLogin(email.trim(), password);
    } catch (caught) {
      const mapped = authErrorKey(caught);
      setError(t(mapped.key, { message: mapped.message }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Compass className="h-6 w-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-tight">
          {t("auth.title")}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {t("auth.subtitle")}
        </p>

        {sessionExpired && !error && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-warning/50 bg-warning/10 px-4 py-3 text-sm"
          >
            {t("auth.sessionExpired")}
          </p>
        )}
        {error && (
          <p
            role="alert"
            data-testid="login-error"
            className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm"
          >
            {error}
          </p>
        )}

        <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t("auth.email")}
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              data-testid="login-email"
              className="min-h-[44px] rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t("auth.password")}
            <input
              type="password"
              autoComplete={registering ? "new-password" : "current-password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              data-testid="login-password"
              className="min-h-[44px] rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            data-testid="login-submit"
            className="min-h-[44px] rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy
              ? t("auth.signingIn")
              : registering
                ? t("auth.register")
                : t("auth.login")}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setRegistering((prev) => !prev);
            setError(null);
          }}
          className="mt-4 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {registering ? t("auth.toggleLogin") : t("auth.toggleRegister")}
        </button>

        <div className="mt-6 flex flex-col gap-1.5 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
          <p className="flex items-start gap-1.5">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            {t("auth.testAccountNote")}
          </p>
          <p>{t("auth.googleNote")}</p>
        </div>
      </div>
    </div>
  );
}
