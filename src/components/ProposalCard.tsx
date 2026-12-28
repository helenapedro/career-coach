import { useState } from "react";
import { Check, Pencil, RotateCcw, X } from "lucide-react";
import {
  FACT_ORDER,
  responsibilityBullets,
  type FactKey,
  type Facts,
} from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";

interface ProposalCardProps {
  facts: Facts;
  /** Original responsibilities answers, for the before and after. */
  said?: string[];
  /** Composed positioned bullets, from the user's words only. */
  bullets?: string[];
  /** Actions show only on the live proposal, not on older snapshots. */
  active: boolean;
  onConfirm: () => void;
  onEdit: (fact: FactKey) => void;
  onStartOver: () => void;
  /** Real mode only: reject the proposal on the backend. */
  onReject?: () => void;
}

export function ProposalCard({
  facts,
  said,
  bullets,
  active,
  onConfirm,
  onEdit,
  onStartOver,
  onReject,
}: ProposalCardProps) {
  const { t } = useLanguage();
  const [choosingFact, setChoosingFact] = useState(false);

  return (
    <div className="w-full min-w-0 max-w-md break-words rounded-2xl border border-primary/20 bg-background p-4 shadow-sm sm:p-5">
      <h3 className="text-sm font-semibold">{t("proposal.title")}</h3>
      <dl className="mt-3 space-y-2.5">
        {FACT_ORDER.map((key) => (
          <div key={key}>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              {t(`fact.${key}` as TranslationKey)}
            </dt>
            {key === "responsibilities" && facts.responsibilities ? (
              <dd>
                {said && said.length > 0 && (
                  <>
                    <p className="mt-1 text-xs font-semibold text-muted-foreground">
                      {t("proposal.youSaid")}
                    </p>
                    {said.map((answer) => (
                      <p
                        key={answer}
                        className="mt-0.5 text-sm italic text-muted-foreground"
                      >
                        &ldquo;{answer}&rdquo;
                      </p>
                    ))}
                    <p className="mt-2.5 text-xs font-semibold text-muted-foreground">
                      {t("proposal.proposedBullets")}
                    </p>
                  </>
                )}
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                  {(bullets ??
                    responsibilityBullets(facts.responsibilities)
                  ).map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
                {said && said.length > 0 && (
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {t("proposal.coachingNote")}
                  </p>
                )}
              </dd>
            ) : (
              <dd className="mt-0.5 text-sm">{facts[key] ?? ""}</dd>
            )}
          </div>
        ))}
      </dl>

      {active &&
        (choosingFact ? (
          <div className="mt-5">
            <p className="text-sm font-medium">{t("proposal.editPrompt")}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {FACT_ORDER.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onEdit(key)}
                  className="rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-accent"
                >
                  {t(`fact.${key}` as TranslationKey)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Check className="h-4 w-4" aria-hidden />
              {t("proposal.confirm")}
            </button>
            <button
              type="button"
              onClick={() => setChoosingFact(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors hover:bg-accent"
            >
              <Pencil className="h-4 w-4" aria-hidden />
              {t("proposal.edit")}
            </button>
            {onReject && (
              <button
                type="button"
                data-testid="proposal-reject"
                onClick={onReject}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors hover:bg-accent"
              >
                <X className="h-4 w-4" aria-hidden />
                {t("proposal.reject")}
              </button>
            )}
            <button
              type="button"
              onClick={onStartOver}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              {t("proposal.startOver")}
            </button>
          </div>
        ))}
    </div>
  );
}
