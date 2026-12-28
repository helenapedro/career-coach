import { useEffect } from "react";
import { CheckCircle2, Compass } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";
import type { Gap, GapKind } from "../services/gaps";

interface GapOffersProps {
  gaps: Gap[];
  onAccept: (gap: Gap) => void;
  onDismiss: (gap: Gap) => void;
  /** Reports which offers became visible, for prototype metrics. */
  onShown: (gapIds: string[]) => void;
}

const TITLE_KEYS: Record<GapKind, TranslationKey> = {
  thinResponsibilities: "gap.thinTitle",
  missingDates: "gap.datesTitle",
  missingTitle: "gap.missingTitleTitle",
  missingEmployer: "gap.missingEmployerTitle",
  checkTitle: "gap.checkTitleTitle",
  checkEmployer: "gap.checkEmployerTitle",
};

const BODY_KEYS: Record<GapKind, TranslationKey> = {
  thinResponsibilities: "gap.thinBody",
  missingDates: "gap.datesBody",
  missingTitle: "gap.missingTitleBody",
  missingEmployer: "gap.missingEmployerBody",
  checkTitle: "gap.checkTitleBody",
  checkEmployer: "gap.checkEmployerBody",
};

/**
 * Guided Build offers: one card per important gap, saying what is
 * missing, why it matters, and the estimated effort. Accepting runs
 * focused coaching for that gap only; dismissing hides the offer for
 * the session with no nagging, while the gap marker stays in the
 * draft. Hybrid: Quick Build first, Guided only where it counts.
 */
export function GapOffers({
  gaps,
  onAccept,
  onDismiss,
  onShown,
}: GapOffersProps) {
  const { t } = useLanguage();
  const ids = gaps.map((gap) => gap.id).join(",");

  useEffect(() => {
    if (ids) onShown(ids.split(","));
  }, [ids, onShown]);

  return (
    <section data-testid="gap-offers" className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <Compass className="h-4 w-4 text-primary" aria-hidden />
        {t("gap.heading")}
      </h2>
      {gaps.length === 0 ? (
        <p className="flex items-start gap-2 rounded-2xl border bg-card p-4 text-sm leading-relaxed text-muted-foreground shadow-sm">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-success"
            aria-hidden
          />
          {t("gap.none")}
        </p>
      ) : (
        gaps.map((gap) => (
          <article
            key={gap.id}
            data-testid={`gap-offer-${gap.kind}`}
            className="rounded-2xl border border-warning/50 bg-card p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold">
                {t(TITLE_KEYS[gap.kind])}
              </h3>
              <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                {t(gap.effort === 1 ? "gap.effortOne" : "gap.effortTwo")}
              </span>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              {t(BODY_KEYS[gap.kind], { label: gap.label })}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => onAccept(gap)}
                data-testid={`gap-accept-${gap.kind}`}
                className="rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {t("gap.accept")}
              </button>
              <button
                type="button"
                onClick={() => onDismiss(gap)}
                data-testid={`gap-dismiss-${gap.kind}`}
                className="rounded-lg border px-3.5 py-2 text-[13px] font-medium transition-colors hover:bg-accent"
              >
                {t("gap.dismiss")}
              </button>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
