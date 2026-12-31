import {
  Compass,
  FileText,
  MessagesSquare,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { View } from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";
import { CountBadge } from "./CountBadge";

const NAV_ITEMS: { view: View; icon: LucideIcon; labelKey: TranslationKey }[] =
  [
    { view: "interviews", icon: MessagesSquare, labelKey: "nav.interviews" },
    { view: "profile", icon: UserRound, labelKey: "nav.profile" },
    { view: "resumes", icon: FileText, labelKey: "nav.resumes" },
  ];

interface SidebarProps {
  view: View;
  candidateName: string | null;
  collectedCount: number;
  confirmedExperienceCount: number;
  /** Everything confirmed: experiences and section entries. */
  confirmedTotal: number;
  /** True right after a confirmation, before the next cycle starts. */
  justConfirmed: boolean;
  onNavigate: (view: View) => void;
}

export function Sidebar({
  view,
  candidateName,
  collectedCount,
  confirmedExperienceCount,
  confirmedTotal,
  justConfirmed,
  onNavigate,
}: SidebarProps) {
  const { t } = useLanguage();
  // Progress semantics: while an interview cycle is being collected
  // the bar tracks that cycle (0 to 5 facts). Once experiences are
  // confirmed and no cycle is in progress, the bar is full and the
  // label counts confirmed experiences, so it never reads 0% beside
  // a confirmed draft.
  const collecting = collectedCount > 0 && !justConfirmed;
  const percent = collecting
    ? Math.round((collectedCount / 5) * 100)
    : confirmedExperienceCount > 0
      ? 100
      : 0;
  const displayName = candidateName ?? t("user.unnamed");
  const initials = candidateName
    ? candidateName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "?";
  const confirmedLabel =
    confirmedExperienceCount > 0
      ? t(
          confirmedExperienceCount === 1
            ? "profile.confirmedExperiencesOne"
            : "profile.confirmedExperiencesMany",
          { count: confirmedExperienceCount },
        )
      : null;

  return (
    <aside className="hidden shrink-0 flex-col border-sidebar-border bg-sidebar md:flex md:min-h-screen md:w-60 md:border-r">
      <div className="flex items-center gap-2.5 px-5 pb-2 pt-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Compass className="h-5 w-5" aria-hidden />
        </span>
        <span className="text-[17px] font-semibold tracking-tight">
          {t("app.name")}
        </span>
      </div>

      <p className="px-5 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {t("nav.workspace")}
      </p>
      <nav className="flex gap-1 px-3 md:flex-col">
        {NAV_ITEMS.map(({ view: itemView, icon: Icon, labelKey }) => {
          const active = view === itemView;
          return (
            <button
              key={itemView}
              type="button"
              onClick={() => onNavigate(itemView)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition-colors md:flex-none ${
                active
                  ? "bg-accent font-semibold text-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              <span className="flex-1">{t(labelKey)}</span>
              {itemView === "profile" && confirmedTotal > 0 && (
                <CountBadge count={confirmedTotal} />
              )}
              {active && (
                <span className="hidden h-1.5 w-1.5 rounded-full bg-primary md:block" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto hidden px-4 pb-5 pt-8 md:block">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-semibold">{t("profile.completion")}</p>
          <p className="mt-1.5 flex items-baseline justify-between text-xs text-muted-foreground">
            <span data-testid="sidebar-progress-label">
              {!collecting && confirmedLabel
                ? confirmedLabel
                : t("profile.factsCollected", { collected: collectedCount })}
            </span>
            <span className="font-semibold text-foreground">{percent}%</span>
          </p>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          {collecting && confirmedLabel && (
            <p className="mt-2 text-xs text-muted-foreground">
              {confirmedLabel}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3 px-1">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
            {initials}
          </span>
          <span className="min-w-0">
            <span
              data-testid="sidebar-user-name"
              className="block truncate text-sm font-semibold"
            >
              {displayName}
            </span>
            <span className="block text-xs text-muted-foreground">
              {t("user.workspace")}
            </span>
          </span>
        </div>
      </div>
    </aside>
  );
}
