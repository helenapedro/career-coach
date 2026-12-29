import {
  CheckCircle2,
  Download,
  FileUp,
  History,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { ActivityEntry } from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";

interface GuidanceCardProps {
  confirmedCount: number;
  /** Label and action for the next step into the interview. */
  ctaLabel: string;
  onCta: () => void;
}

/**
 * Completeness and next-step guidance, with the you're-in-control
 * message integrated: the profile only ever holds confirmed facts.
 */
export function GuidanceCard({
  confirmedCount,
  ctaLabel,
  onCta,
}: GuidanceCardProps) {
  const { t } = useLanguage();
  return (
    <section className="rounded-2xl border border-primary/15 bg-accent/60 p-5">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <ShieldCheck className="h-4 w-4 text-primary" aria-hidden />
        {t("profile.guidanceTitle")}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {confirmedCount === 0
          ? t("profile.guidanceNone")
          : t("profile.guidanceSome")}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {t("control.body")}
      </p>
      <button
        type="button"
        onClick={onCta}
        className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        <Plus className="h-4 w-4" aria-hidden />
        {ctaLabel}
      </button>
    </section>
  );
}

const ACTIVITY_ICONS: Record<ActivityEntry["kind"], LucideIcon> = {
  confirmed: CheckCircle2,
  imported: FileUp,
  edited: Pencil,
  deleted: Trash2,
  generated: Download,
  entryAdded: Plus,
  entryEdited: Pencil,
  entryDeleted: Trash2,
};

/** Recent profile activity, newest first. */
export function ActivityCard({ activity }: { activity: ActivityEntry[] }) {
  const { language, t } = useLanguage();
  const formatAt = (at: number) =>
    new Intl.DateTimeFormat(language === "pt" ? "pt-PT" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(at);

  const describe = (entry: ActivityEntry): string => {
    if (entry.kind === "generated") return t("activity.generated");
    if (entry.kind === "edited" && entry.fact) {
      return t("activity.edited", {
        fact: t(`fact.${entry.fact}` as TranslationKey),
        label: entry.label,
      });
    }
    return t(`activity.${entry.kind}` as TranslationKey, {
      label: entry.label,
    });
  };

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <History className="h-4 w-4 text-primary" aria-hidden />
        {t("activity.title")}
      </h3>
      {activity.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-3">
          {activity.map((entry) => {
            const Icon = ACTIVITY_ICONS[entry.kind];
            return (
              <li key={entry.id} className="flex gap-2.5">
                <Icon
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="break-words text-sm">{describe(entry)}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatAt(entry.at)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t("activity.empty")}
        </p>
      )}
    </section>
  );
}
