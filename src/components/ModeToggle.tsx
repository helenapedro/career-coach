import { FlaskConical, LogOut, Radio } from "lucide-react";
import type { Mode } from "../types";
import { useLanguage } from "../i18n/LanguageContext";

interface ModeToggleProps {
  mode: Mode;
  email: string | null;
  onModeChange: (mode: Mode) => void;
  onLogout: () => void;
}

/**
 * Demo vs Real API switch, always visible in the top bar with a
 * badge naming the current mode, so mock data is never confused
 * with real data.
 */
export function ModeToggle({
  mode,
  email,
  onModeChange,
  onLogout,
}: ModeToggleProps) {
  const { t } = useLanguage();
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        data-testid="mode-badge"
        className={`hidden max-w-[220px] truncate rounded-full px-2.5 py-1 text-[11px] font-semibold lg:inline-block ${
          mode === "real"
            ? "bg-emerald-100 text-emerald-900"
            : "bg-amber-100 text-amber-900"
        }`}
      >
        {mode === "real"
          ? t("mode.realBadge", { email: email ?? "" })
          : t("mode.demoBadge")}
      </span>
      <div
        className="flex rounded-lg border bg-secondary p-0.5"
        role="group"
        aria-label={t("mode.label")}
      >
        {(
          [
            { value: "demo", label: t("mode.demo"), Icon: FlaskConical },
            { value: "real", label: t("mode.real"), Icon: Radio },
          ] as const
        ).map(({ value, label, Icon }) => {
          const active = mode === value;
          return (
            <button
              key={value}
              type="button"
              data-testid={`mode-${value}`}
              onClick={() => onModeChange(value)}
              aria-pressed={active}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 ${
                active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {label}
            </button>
          );
        })}
      </div>
      {mode === "real" && email && (
        <button
          type="button"
          data-testid="logout"
          onClick={onLogout}
          title={t("mode.logout")}
          aria-label={t("mode.logout")}
          className="shrink-0 rounded-lg border p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <LogOut className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );
}
