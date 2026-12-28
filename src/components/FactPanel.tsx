import {
  Briefcase,
  Building2,
  CalendarCheck2,
  CalendarDays,
  Check,
  ListChecks,
  type LucideIcon,
} from "lucide-react";
import {
  FACT_ORDER,
  responsibilityBullets,
  type FactKey,
  type Facts,
} from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";

export const FACT_ICONS: Record<FactKey, LucideIcon> = {
  employer: Building2,
  jobTitle: Briefcase,
  startDate: CalendarDays,
  endDate: CalendarCheck2,
  responsibilities: ListChecks,
};

interface FactsCardProps {
  facts: Facts;
  collectedCount: number;
  confirmedCount: number;
  confirmed: boolean;
  /** Thin responsibilities answer being coached, if any. */
  coachingOriginal?: string | null;
}

/**
 * Progress and fact list for the experience currently being collected.
 * Every number comes from the interview state, one source of truth.
 */
export function FactsCard({
  facts,
  collectedCount,
  confirmedCount,
  confirmed,
  coachingOriginal,
}: FactsCardProps) {
  const { t } = useLanguage();
  const percent = Math.round((collectedCount / 5) * 100);

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Briefcase className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-[15px] font-semibold leading-tight">
            {t("panel.title")}
          </h2>
          <p className="text-xs text-muted-foreground">
            {t("panel.subtitle")}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-secondary p-3.5">
        <p className="flex items-baseline justify-between text-[13px] font-semibold">
          <span>
            {t("profile.factsCollected", { collected: collectedCount })}
          </span>
          <span>{percent}%</span>
        </p>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-border"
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
        <p className="mt-2 text-xs text-muted-foreground">
          {t("panel.confirmedCount", { confirmed: confirmedCount })}
        </p>
      </div>

      <FactList
        facts={facts}
        confirmed={confirmed}
        coachingOriginal={coachingOriginal}
      />
    </section>
  );
}

/** The five facts with pending or confirmed badges. */
export function FactList({
  facts,
  confirmed,
  coachingOriginal,
}: {
  facts: Facts;
  confirmed: boolean;
  coachingOriginal?: string | null;
}) {
  const { t } = useLanguage();

  return (
    <ul className="mt-2 divide-y">
      {FACT_ORDER.map((key) => {
        const Icon = FACT_ICONS[key];
        const coaching =
          key === "responsibilities" && !facts[key] && coachingOriginal;
        const value = facts[key] ?? (coaching ? coachingOriginal : null);
        return (
          <li key={key} className="flex gap-3 py-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-secondary text-muted-foreground">
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">
                {t(`fact.${key}` as TranslationKey)}
              </p>
              {value ? (
                <>
                  {key === "responsibilities" ? (
                    <ul className="mt-0.5 list-disc space-y-1 break-words pl-5 text-sm">
                      {responsibilityBullets(value).map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-0.5 whitespace-pre-line break-words text-sm">
                      {value}
                    </p>
                  )}
                  {confirmed ? (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                      <Check className="h-3 w-3" aria-hidden />
                      {t("panel.confirmed")}
                    </span>
                  ) : coaching ? (
                    <span className="mt-1.5 inline-block rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                      {t("panel.coaching")}
                    </span>
                  ) : (
                    <span className="mt-1.5 inline-block rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                      {t("panel.pending")}
                    </span>
                  )}
                </>
              ) : (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {t("panel.notCollected")}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
