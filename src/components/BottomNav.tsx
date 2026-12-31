import {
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

/**
 * Small-screen navigation: a fixed bottom bar with the three
 * destinations, icons plus labels, thumb reachable. The sidebar
 * takes over from the md breakpoint up.
 */
export function BottomNav({
  view,
  confirmedTotal,
  onNavigate,
}: {
  view: View;
  confirmedTotal: number;
  onNavigate: (view: View) => void;
}) {
  const { t } = useLanguage();

  return (
    <nav
      aria-label={t("nav.workspace")}
      data-testid="bottom-nav"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-sidebar-border bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-3">
        {NAV_ITEMS.map(({ view: itemView, icon: Icon, labelKey }) => {
          const active = view === itemView;
          return (
            <button
              key={itemView}
              type="button"
              onClick={() => onNavigate(itemView)}
              aria-current={active ? "page" : undefined}
              data-testid={`bottom-nav-${itemView}`}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-2 py-2 text-[11px] font-medium transition-colors ${
                active
                  ? "font-semibold text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                className={`relative flex h-7 w-12 items-center justify-center rounded-full ${
                  active ? "bg-accent" : ""
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden />
                {itemView === "profile" && confirmedTotal > 0 && (
                  <span className="absolute -right-1 -top-1.5">
                    <CountBadge count={confirmedTotal} />
                  </span>
                )}
              </span>
              <span className="max-w-full truncate">{t(labelKey)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
