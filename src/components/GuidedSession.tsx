import { useState } from "react";
import { Compass, X } from "lucide-react";
import {
  responsibilityBullets,
  type ConfirmedExperience,
  type FactKey,
} from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import { composeBullets, isSkipAnswer } from "../services/coaching";
import { validateDateAnswer } from "../services/dateValidation";
import type { Gap } from "../services/gaps";

interface GuidedSessionProps {
  gap: Gap;
  experience: ConfirmedExperience;
  /** Applies one fact update to the confirmed experience. */
  onUpdateFact: (id: number, fact: FactKey, value: string) => void;
  /** Counts one answered coaching question for prototype metrics. */
  onQuestionAnswered: () => void;
  /** Closes the session; dismissed means hide the offer, no nagging. */
  onClose: (dismissed: boolean) => void;
}

/**
 * Focused Guided Build coaching for one accepted gap offer. Thin
 * responsibilities reuse the v4 coaching cycle (scope, then tools
 * and outcome, skip always allowed, bullets composed only from the
 * user's words). Missing dates get two targeted questions with the
 * v3 date validation. Missing title or employer is one question.
 * Nothing here interrogates beyond the gap the user chose to close.
 */
export function GuidedSession({
  gap,
  experience,
  onUpdateFact,
  onQuestionAnswered,
  onClose,
}: GuidedSessionProps) {
  const { language, t } = useLanguage();
  const [step, setStep] = useState(0);
  const [input, setInput] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [startDraft, setStartDraft] = useState<string | null>(null);

  const thinBullet =
    responsibilityBullets(experience.responsibilities ?? "").find(
      (bullet) => bullet.split(/\s+/).filter(Boolean).length < 4,
    ) ?? experience.responsibilities ?? "";

  const question =
    gap.kind === "thinResponsibilities"
      ? step === 0
        ? t("coaching.scope", { value: thinBullet })
        : t("coaching.tools")
      : gap.kind === "missingDates"
        ? step === 0
          ? t("guided.datesStart")
          : t("guided.datesEnd")
        : gap.kind === "missingTitle"
          ? t("guided.titleQuestion")
          : gap.kind === "checkTitle"
            ? t("guided.checkTitleQuestion")
            : gap.kind === "checkEmployer"
              ? t("guided.checkEmployerQuestion")
              : t("guided.employerQuestion");

  const finishThin = (collected: string[]) => {
    if (collected.length === 0) {
      onClose(true);
      return;
    }
    const composed = composeBullets([thinBullet, ...collected], language, true);
    const others = responsibilityBullets(
      experience.responsibilities ?? "",
    ).filter((bullet) => bullet !== thinBullet);
    const bullets = [...composed, ...others].slice(0, 4);
    onUpdateFact(experience.id, "responsibilities", bullets.join("\n"));
    onClose(false);
  };

  const submit = () => {
    const value = input.trim();
    if (!value) return;
    onQuestionAnswered();
    setInput("");
    setError(false);

    if (gap.kind === "thinResponsibilities") {
      if (isSkipAnswer(value)) {
        finishThin(answers);
        return;
      }
      const collected = [...answers, value];
      if (step === 0) {
        setAnswers(collected);
        setStep(1);
      } else {
        finishThin(collected);
      }
      return;
    }

    if (gap.kind === "missingDates") {
      const fact: FactKey = step === 0 ? "startDate" : "endDate";
      const facts = { ...experience, startDate: startDraft ?? experience.startDate };
      const result = validateDateAnswer(fact, value, facts, language);
      if (!result.ok) {
        setError(true);
        setInput(value);
        return;
      }
      if (step === 0) {
        setStartDraft(result.normalized);
        setStep(1);
      } else {
        if (startDraft) onUpdateFact(experience.id, "startDate", startDraft);
        onUpdateFact(experience.id, "endDate", result.normalized);
        onClose(false);
      }
      return;
    }

    onUpdateFact(
      experience.id,
      gap.kind === "missingTitle" || gap.kind === "checkTitle"
        ? "jobTitle"
        : "employer",
      value,
    );
    onClose(false);
  };

  const skip = () => {
    if (gap.kind === "thinResponsibilities") {
      finishThin(answers);
    } else {
      onClose(true);
    }
  };

  return (
    <section
      data-testid="guided-session"
      className="rounded-2xl border border-primary/25 bg-accent/50 p-4 shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Compass className="h-4 w-4 text-primary" aria-hidden />
          {t("guided.title")}
        </h2>
        <button
          type="button"
          onClick={() => onClose(true)}
          aria-label={t("guided.close")}
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <p className="mt-1 text-xs font-medium text-muted-foreground">
        {gap.label}
      </p>
      <p className="mt-3 text-sm leading-relaxed" role="status">
        {question}
      </p>
      <div className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") submit();
          }}
          autoFocus
          aria-label={question}
          data-testid="guided-input"
          className="min-w-0 flex-1 rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40"
        />
        <button
          type="button"
          onClick={submit}
          data-testid="guided-continue"
          className="shrink-0 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {t("guided.continue")}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-xs font-medium text-destructive">
          {t("profile.dateError")}
        </p>
      )}
      <button
        type="button"
        onClick={skip}
        data-testid="guided-skip"
        className="mt-3 rounded-lg border bg-card px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-accent"
      >
        {t("coaching.skip")}
      </button>
    </section>
  );
}
