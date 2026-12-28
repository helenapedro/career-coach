import { ChevronRight, Compass, Globe } from "lucide-react";
import type { Language, Mode, View } from "../types";
import { ModeToggle } from "./ModeToggle";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";

const VIEW_LABELS: Record<View, TranslationKey> = {
  profile: "nav.profile",
  interviews: "nav.interviews",
  resumes: "nav.resumes",
};

const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "pt", label: "PT" },
];

interface TopBarProps {
  view: View;
  mode: Mode;
  email: string | null;
  onModeChange: (mode: Mode) => void;
  onLogout: () => void;
  /**
   * Unauthenticated Real mode: brand, mode toggle, and language
   * toggle only. No breadcrumb, because no app route is open.
   */
  loginOnly?: boolean;
}

export function TopBar({
  view,
  mode,
  email,
  onModeChange,
  onLogout,
  loginOnly = false,
}: TopBarProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="flex items-center justify-between gap-3 border-b bg-background px-4 py-3.5 sm:px-5 md:px-10">
      {loginOnly ? (
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Compass className="h-5 w-5" aria-hidden />
          </span>
          <span className="truncate text-[17px] font-semibold tracking-tight">
            {t("app.name")}
          </span>
        </span>
      ) : (
        <>
          <nav
            aria-label="Breadcrumb"
            className="hidden min-w-0 items-center gap-1.5 text-sm text-muted-foreground sm:flex"
          >
            <span>{t("nav.workspace")}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="font-semibold text-foreground">
              {t(VIEW_LABELS[view])}
            </span>
          </nav>

          <span className="truncate text-[15px] font-semibold tracking-tight sm:hidden">
            {t("app.name")}
          </span>
        </>
      )}

      <div className="flex min-w-0 shrink items-center gap-2">
        <ModeToggle
          mode={mode}
          email={email}
          onModeChange={onModeChange}
          onLogout={onLogout}
        />
        <Globe className="hidden h-4 w-4 text-muted-foreground min-[420px]:block" aria-hidden />
        <div
          className="flex rounded-lg border bg-secondary p-0.5"
          role="group"
          aria-label="Language"
        >
          {LANGUAGE_OPTIONS.map(({ value, label }) => {
            const active = language === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setLanguage(value)}
                aria-pressed={active}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
