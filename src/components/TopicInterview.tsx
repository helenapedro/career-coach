import { useState } from "react";
import { Compass, Sparkles } from "lucide-react";
import { emptyExtraSections, type ExtraSectionKind } from "../types";
import type { InterviewState } from "../hooks/useInterview";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";
import {
  composeDatedEntry,
  isDatedKind,
  parseDatedEntry,
  parseEntryList,
  topicSample,
  type DatedEntry,
} from "../services/topicInterview";
import { Composer } from "./Composer";
import { DemoTag } from "./DemoTag";

const QUESTIONS: Record<ExtraSectionKind, TranslationKey> = {
  education: "topic.askEducation",
  training: "topic.askTraining",
  languages: "topic.askLanguages",
  skills: "topic.askSkills",
};

type Review =
  { type: "dated"; entry: DatedEntry } | { type: "list"; text: string };

const inputClass =
  "mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring/40";

/**
 * Demo only: one interview topic beyond work experience. One question,
 * then a review where every part can be corrected, then one
 * confirmation. Render it with the topic as its key.
 */
export function TopicInterview({
  kind,
  interview,
  onAnswered,
}: {
  kind: ExtraSectionKind;
  interview: InterviewState;
  onAnswered: () => void;
}) {
  const { language, t } = useLanguage();
  const [answer, setAnswer] = useState<string | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [saved, setSaved] = useState(false);

  const entries =
    review === null
      ? []
      : review.type === "dated"
        ? [
            review.entry.title.trim() ? composeDatedEntry(review.entry) : "",
          ].filter(Boolean)
        : parseEntryList(review.text);

  const readAnswer = (text: string) => {
    setAnswer(text);
    setSaved(false);
    setReview(
      isDatedKind(kind)
        ? { type: "dated", entry: parseDatedEntry(text) }
        : { type: "list", text: parseEntryList(text).join("\n") },
    );
  };

  const confirm = () => {
    interview.importExperiences({
      name: null,
      tagline: null,
      experiences: [],
      sections: { ...emptyExtraSections(), [kind]: entries },
      contentLanguage: null,
      titleShortened: false,
    });
    setReview(null);
    setAnswer(null);
    setSaved(true);
    onAnswered();
  };

  const datedFields = [
    { key: "title", label: t("topic.fieldTitle") },
    { key: "institution", label: t("topic.fieldInstitution") },
    { key: "dates", label: t("topic.fieldDates") },
  ] as const;

  return (
    <section
      data-testid="topic-interview"
      className="flex min-w-0 flex-col rounded-2xl border bg-card shadow-sm"
    >
      <header className="flex items-center gap-3 border-b px-4 py-4 md:px-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Compass className="h-5 w-5" aria-hidden />
        </span>
        <h2 className="flex flex-1 flex-wrap items-center gap-2 text-[15px] font-semibold leading-tight">
          {t(`section.${kind}`)}
          <DemoTag />
        </h2>
      </header>
      <div className="flex flex-col gap-4 px-4 py-5 md:px-6">
        {saved && (
          <p
            role="status"
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-medium"
          >
            {t("topic.saved")}
          </p>
        )}
        <div className="flex gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Sparkles className="h-4 w-4" aria-hidden />
          </span>
          <p className="rounded-2xl rounded-tl-md bg-secondary px-4 py-2.5 text-sm">
            {t(QUESTIONS[kind])}
          </p>
        </div>
        {answer && (
          <p className="max-w-[85%] self-end whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground">
            {answer}
          </p>
        )}
        {review && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (entries.length > 0) confirm();
            }}
            data-testid="topic-review"
            className="rounded-xl border-2 border-dashed border-amber-400/80 bg-amber-50/70 p-4"
          >
            <h3 className="text-sm font-semibold">{t("topic.reviewTitle")}</h3>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {t("control.body")}
            </p>
            {review.type === "dated" ? (
              <div className="mt-3 grid gap-3">
                {datedFields.map(({ key, label }) => (
                  <label key={key} className="block text-[13px] font-semibold">
                    {label}
                    <input
                      value={review.entry[key]}
                      onChange={(event) =>
                        setReview({
                          type: "dated",
                          entry: { ...review.entry, [key]: event.target.value },
                        })
                      }
                      data-testid={`topic-${key}`}
                      className={inputClass}
                    />
                  </label>
                ))}
              </div>
            ) : (
              <label className="mt-3 block text-[13px] font-semibold">
                {t("profile.sectionEditHint")}
                <textarea
                  value={review.text}
                  onChange={(event) =>
                    setReview({ type: "list", text: event.target.value })
                  }
                  rows={4}
                  data-testid="topic-list"
                  className={inputClass}
                />
              </label>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={entries.length === 0}
                data-testid="topic-confirm"
                className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {t("proposal.confirm")}
              </button>
              <button
                type="button"
                data-testid="topic-discard"
                onClick={() => {
                  setReview(null);
                  setAnswer(null);
                }}
                className="rounded-lg border bg-card px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
              >
                {t("topic.discard")}
              </button>
            </div>
          </form>
        )}
      </div>
      <Composer
        disabled={review !== null}
        onSubmit={readAnswer}
        sampleAnswer={topicSample(kind, language)}
      />
    </section>
  );
}
