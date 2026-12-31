import { useEffect, useRef } from "react";
import { Compass, Sparkles, Volume2 } from "lucide-react";
import type { Message, View } from "../types";
import type { InterviewState } from "../hooks/useInterview";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";
import { speak } from "../hooks/useSpeech";
import { factSample } from "../services/topicInterview";
import { Composer } from "./Composer";
import { ProposalCard } from "./ProposalCard";
import { ConfirmedActions, DateChoiceActions } from "./ConfirmedActions";

interface ChatPanelProps {
  interview: InterviewState;
  onNavigate: (view: View) => void;
  /** Demo only: offers an example answer for the current question. */
  offerSamples?: boolean;
}

export function ChatPanel({
  interview,
  onNavigate,
  offerSamples = false,
}: ChatPanelProps) {
  const { language, t } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { messages, phase, typing, collectedCount } = interview;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  const lastProposalId = [...messages]
    .reverse()
    .find((message) => message.kind === "proposal")?.id;
  const lastConfirmedId = [...messages]
    .reverse()
    .find((message) => message.kind === "confirmed")?.id;
  const lastDateChoiceId = [...messages]
    .reverse()
    .find((message) => message.kind === "dateChoice")?.id;

  const coachText = (message: Message): string => {
    if (message.kind === "literal") return message.text;
    if (message.kind === "confirmed") return t("confirmed.message");
    if (message.kind === "text" && message.role === "coach")
      return t(message.textKey as TranslationKey, message.params);
    return "";
  };

  const renderMessage = (message: Message) => {
    if (message.role === "user") {
      return (
        <div key={message.id} className="flex flex-col items-end">
          <span className="mb-1 text-xs font-medium text-muted-foreground">
            {t("chat.you")}
          </span>
          <p className="max-w-[85%] break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground">
            {message.text}
          </p>
        </div>
      );
    }

    return (
      <div key={message.id} className="flex gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Sparkles className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-xs font-semibold">{t("app.name")}</p>
          {message.kind === "dateChoice" ? (
            <>
              <p className="inline-block max-w-full break-words rounded-2xl rounded-tl-md bg-secondary px-4 py-2.5 text-sm">
                {t("date.choice", { value: message.text })}
              </p>
              {interview.pendingDateChoice &&
                message.id === lastDateChoiceId && (
                  <DateChoiceActions
                    onUseAsWritten={interview.acceptDateAsWritten}
                    onTypeAgain={interview.retryDate}
                  />
                )}
            </>
          ) : message.kind === "proposal" ? (
            <ProposalCard
              facts={message.facts}
              said={message.said}
              bullets={message.bullets}
              active={phase === "proposal" && message.id === lastProposalId}
              onConfirm={interview.confirmProposal}
              onEdit={interview.editFact}
              onStartOver={interview.startOver}
              onReject={interview.rejectProposal}
            />
          ) : (
            <>
              <p className="inline-block max-w-full whitespace-pre-wrap break-words rounded-2xl rounded-tl-md bg-secondary px-4 py-2.5 text-sm">
                {coachText(message)}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const text = coachText(message);
                    if (interview.listenToMessage) {
                      interview.listenToMessage(text);
                    } else {
                      speak(text, language);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden />
                  {t("chat.listen")}
                </button>
                {interview.coachingStep &&
                  !typing &&
                  message.id === messages[messages.length - 1]?.id && (
                    <button
                      type="button"
                      onClick={interview.skipCoaching}
                      className="rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-accent"
                    >
                      {t("coaching.skip")}
                    </button>
                  )}
                {message.kind === "confirmed" &&
                  phase === "confirmed" &&
                  message.id === lastConfirmedId && (
                    <ConfirmedActions
                      onAddAnother={interview.addAnotherExperience}
                      onStartOver={interview.startOver}
                      onNavigate={onNavigate}
                    />
                  )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="flex min-w-0 flex-col rounded-2xl border bg-card shadow-sm">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-4 md:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Compass className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold leading-tight">
              {t("app.name")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t("chat.subtitle")}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
          {t("chat.factsPill", { collected: collectedCount })}
        </span>
      </header>

      <div
        ref={scrollRef}
        className="max-h-[560px] min-w-0 flex-1 overflow-y-auto px-4 py-5 md:px-6"
      >
        <div className="banner-dots relative overflow-hidden rounded-2xl bg-accent px-5 py-4">
          <h3 className="text-[15px] font-semibold">
            {t("chat.bannerTitle")}
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            {t("chat.bannerBody")}
          </p>
        </div>

        <div className="my-6 flex items-center gap-4" aria-hidden>
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {t("chat.sessionStarted")}
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="flex flex-col gap-5">
          {messages.map(renderMessage)}
          {typing && (
            <div
              className="flex items-center gap-3"
              role="status"
              aria-label={t("chat.typing")}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Sparkles className="h-4 w-4" aria-hidden />
              </span>
              <span className="flex gap-1 rounded-2xl rounded-tl-md bg-secondary px-4 py-3">
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" />
              </span>
            </div>
          )}
        </div>
      </div>

      {interview.errorMessage && (
        <div
          role="alert"
          data-testid="chat-error"
          className="flex items-start justify-between gap-3 border-t border-destructive/30 bg-destructive/10 px-4 py-3 text-sm md:px-6"
        >
          <span>
            <strong>{t("real.errorTitle")}.</strong> {interview.errorMessage}
          </span>
          <button
            type="button"
            onClick={interview.clearError}
            className="shrink-0 font-medium underline-offset-4 hover:underline"
          >
            {t("real.dismiss")}
          </button>
        </div>
      )}
      <Composer
        disabled={phase !== "asking" || typing}
        onSubmit={interview.submitAnswer}
        onTranscribeRecording={interview.transcribeRecording}
        restoredDraft={interview.unsentAnswer}
        onDraftEdited={interview.discardUnsentAnswer}
        sampleAnswer={
          offerSamples && !interview.coachingStep
            ? factSample(interview.currentFact, language)
            : undefined
        }
      />
    </section>
  );
}
