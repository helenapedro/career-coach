import { useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, ShieldCheck } from "lucide-react";
import {
  hasSectionEntries,
  sectionEntryCount,
  type Depth,
  type ExtraSectionKind,
  type Facts,
  type ImportPayload,
  type Mode,
  type View,
} from "../types";
import type { InterviewState } from "../hooks/useInterview";
import { useLanguage } from "../i18n/LanguageContext";
import { composeSummary } from "../services/summary";
import { detectGaps } from "../services/gaps";
import { TopicInterview } from "../components/TopicInterview";
import { PillGroup } from "../components/PillGroup";
import { DemoTag } from "../components/DemoTag";
import { PageHeader } from "../components/PageHeader";
import { DepthControl } from "../components/DepthControl";
import { QuickBuild } from "../components/QuickBuild";
import { RealQuickBuild } from "../components/RealQuickBuild";
import { ChatPanel } from "../components/ChatPanel";
import { ResumePreview } from "../components/ResumePreview";
import { PreviewModal } from "../components/PreviewModal";

interface InterviewsPageProps {
  interview: InterviewState;
  mode: Mode;
  depth: Depth;
  onDepthChange: (depth: Depth) => void;
  onNavigate: (view: View) => void;
  /** Demo only: counts an answered topic question. */
  onTopicAnswered: () => void;
  /** Demo only: asks to clear the whole demo session. */
  onResetDemo: () => void;
}

/**
 * Hybrid start: Quick Build by default, Guided Build interview one
 * switch away, and the live resume draft beside whichever is active.
 * Show progress through results: the sheet fills as answers arrive,
 * the in-progress experience dashed with a pending label until it is
 * confirmed, gap markers where important gaps remain. The small
 * progress pill in the chat header is the only checklist indicator.
 * On small screens the sheet sits behind a Chat / Preview toggle.
 */
export function InterviewsPage({
  interview,
  mode,
  depth,
  onDepthChange,
  onNavigate,
  onTopicAnswered,
  onResetDemo,
}: InterviewsPageProps) {
  const { language, t } = useLanguage();
  const [tab, setTab] = useState<"chat" | "preview">("chat");
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [underReview, setUnderReview] = useState<ImportPayload | null>(null);
  // Demo only: what the guided interview is about.
  const [topic, setTopic] = useState<"work" | ExtraSectionKind>("work");
  // Dot on the Preview tab when the draft changes while in Chat.
  const [previewUpdated, setPreviewUpdated] = useState(false);
  const seenSignature = useRef<string | null>(null);
  const experiences = interview.confirmedExperiences;
  const hasDraft =
    experiences.length > 0 || hasSectionEntries(interview.extraSections);
  const gaps = useMemo(
    () => detectGaps(experiences, language),
    [experiences, language],
  );
  const summary =
    interview.summaryOverride ??
    composeSummary(experiences, interview.contentLanguage ?? language);

  // The in-progress experience, shown pending in the sheet. During
  // responsibilities coaching the original answer stands in.
  const pending: Facts | null = useMemo(() => {
    if (interview.phase === "confirmed") return null;
    const facts: Facts = {
      ...interview.facts,
      responsibilities:
        interview.facts.responsibilities ?? interview.coachingOriginal,
    };
    return Object.values(facts).some(Boolean) ? facts : null;
  }, [interview.phase, interview.facts, interview.coachingOriginal]);

  const draftSignature = JSON.stringify([
    experiences.map((experience) => experience.id),
    pending,
    interview.sectionEntries,
    underReview,
  ]);
  useEffect(() => {
    if (seenSignature.current === null) {
      seenSignature.current = draftSignature;
      return;
    }
    if (tab === "preview") {
      seenSignature.current = draftSignature;
      setPreviewUpdated(false);
    } else if (draftSignature !== seenSignature.current) {
      setPreviewUpdated(true);
    }
  }, [draftSignature, tab]);

  const confirmedTotal =
    experiences.length + sectionEntryCount(interview.extraSections);
  const topics = (
    ["work", "education", "training", "languages", "skills"] as const
  ).map((value) => {
    const count =
      value === "work"
        ? experiences.length
        : interview.extraSections[value].length;
    const name =
      value === "work" ? t("profile.sectionWork") : t(`section.${value}`);
    return { value, label: count > 0 ? `${name} (${count})` : name };
  });
  const contact = interview.contact
    ? [interview.contact.location, interview.contact.email]
        .filter(Boolean)
        .join(" | ")
    : "";

  const importAndShowDraft = (payload: ImportPayload) => {
    interview.importExperiences(payload);
    onNavigate("resumes");
  };

  return (
    <>
      <PageHeader
        eyebrowKey="interviews.eyebrow"
        titleKey="interviews.title"
        subtitleKey="interviews.subtitle"
      />
      <DepthControl depth={depth} onChange={onDepthChange} />

      <div
        role="tablist"
        aria-label={t("interviews.tabPreview")}
        className="mb-4 inline-flex gap-1 rounded-xl border bg-card p-1 shadow-sm xl:hidden"
      >
        {(["chat", "preview"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            data-testid={`interview-tab-${value}`}
            onClick={() => setTab(value)}
            className={`relative min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              tab === value
                ? "bg-primary text-primary-foreground"
                : "hover:bg-accent"
            }`}
          >
            {t(value === "chat" ? "interviews.tabChat" : "interviews.tabPreview")}
            {value === "preview" && previewUpdated && tab !== "preview" && (
              <span
                data-testid="preview-updated-dot"
                aria-hidden
                className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-warning ring-2 ring-card"
              />
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_500px]">
        <div className={tab === "preview" ? "hidden xl:block" : ""}>
          {interview.loading ? (
            <p
              role="status"
              className="rounded-2xl border bg-card px-5 py-8 text-sm text-muted-foreground shadow-sm"
            >
              {t("real.loading")}
            </p>
          ) : depth === "quick" &&
            mode === "real" &&
            interview.importText &&
            interview.confirmTextImport &&
            interview.refreshProfile &&
            interview.quickDrafts ? (
            <RealQuickBuild
              hasDraft={hasDraft}
              importText={interview.importText}
              confirmTextImport={interview.confirmTextImport}
              refreshProfile={interview.refreshProfile}
              drafts={interview.quickDrafts}
              onGoGuided={() => onDepthChange("guided")}
              onSeeDraft={() => onNavigate("resumes")}
              onPending={setUnderReview}
            />
          ) : depth === "quick" ? (
            <QuickBuild
              hasDraft={hasDraft}
              onImport={importAndShowDraft}
              onImportPart={interview.importExperiences}
              onPending={setUnderReview}
            />
          ) : (
            <>
              {mode === "demo" && (
                <div className="mb-4">
                  <p className="mb-2 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
                    <DemoTag />
                    {t("topic.choose")}
                  </p>
                  <PillGroup
                    label={t("topic.label")}
                    testId="topic"
                    options={topics}
                    value={topic}
                    onChange={setTopic}
                  />
                </div>
              )}
              {mode === "demo" && topic !== "work" ? (
                <TopicInterview
                  key={topic}
                  kind={topic}
                  interview={interview}
                  onAnswered={onTopicAnswered}
                />
              ) : (
                <ChatPanel
                  interview={interview}
                  onNavigate={onNavigate}
                  offerSamples={mode === "demo"}
                />
              )}
            </>
          )}
          {mode === "demo" && (
            <p className="mt-3 flex flex-wrap items-center gap-1.5 px-1 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              {t("chat.prototypeNote")}
              <button
                type="button"
                onClick={onResetDemo}
                data-testid="demo-reset"
                className="min-h-[36px] px-1 font-semibold underline underline-offset-4 hover:text-foreground"
              >
                {t("demo.reset")}
              </button>
            </p>
          )}
        </div>
        <div className={tab === "chat" ? "hidden xl:block" : ""}>
          <div className="relative">
            <ResumePreview
              experiences={experiences}
              name={interview.candidateName}
              tagline={interview.tagline}
              sections={interview.extraSections}
              docLanguage={interview.contentLanguage}
              summary={summary}
              gaps={gaps}
              pending={pending}
              pendingImport={underReview}
              contact={contact}
              baseSize={12}
            />
            <button
              type="button"
              data-testid="preview-expand"
              aria-label={t("preview.expand")}
              title={t("preview.expand")}
              onClick={() => setPreviewExpanded(true)}
              className="absolute right-3 top-3 rounded-lg border bg-white/95 p-2.5 text-slate-700 shadow-sm transition-colors hover:bg-accent"
            >
              <Maximize2 className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <p
              data-testid="preview-confirmed"
              className="text-xs font-semibold"
            >
              {t("preview.confirmedCount", { count: confirmedTotal })}
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["profile", "preview.editProfile"],
                  ["resumes", "preview.openResume"],
                ] as const
              ).map(([target, labelKey]) => (
                <button
                  key={target}
                  type="button"
                  data-testid={`preview-to-${target}`}
                  onClick={() => onNavigate(target)}
                  className="rounded-lg border bg-card px-3 py-2 text-[13px] font-medium transition-colors hover:bg-accent"
                >
                  {t(labelKey)}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-3 px-1 text-xs leading-relaxed text-muted-foreground">
            {t("preview.liveNote")} {t("control.body")}
          </p>
        </div>
      </div>
      {previewExpanded && (
        <PreviewModal
          preview={{
            experiences,
            name: interview.candidateName,
            tagline: interview.tagline,
            sections: interview.extraSections,
            docLanguage: interview.contentLanguage,
            summary,
            gaps,
            pending,
            pendingImport: underReview,
            contact,
          }}
          onClose={() => setPreviewExpanded(false)}
        />
      )}
    </>
  );
}
