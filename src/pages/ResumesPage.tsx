import { useMemo, useState } from "react";
import { AlertTriangle, Download } from "lucide-react";
import {
  hasSectionEntries,
  sectionEntryCount,
  type Depth,
  type ExtraSectionKind,
  type Mode,
  type View,
} from "../types";
import { en } from "../i18n/en";
import { pt } from "../i18n/pt";
import type { InterviewState } from "../hooks/useInterview";
import type { PrototypeMetrics } from "../hooks/usePrototypeMetrics";
import { useLanguage } from "../i18n/LanguageContext";
import { generateResumePdf, type ResumePdfLabels } from "../services/resumePdf";
import { resumeAsText } from "../services/resumeText";
import { composeSummary } from "../services/summary";
import { detectGaps, type Gap } from "../services/gaps";
import { PageHeader } from "../components/PageHeader";
import { DepthControl } from "../components/DepthControl";
import { ResumePreview } from "../components/ResumePreview";
import { GapOffers } from "../components/GapOffers";
import { GuidedSession } from "../components/GuidedSession";
import { MetricsPanel } from "../components/MetricsPanel";
import { SummaryEditor } from "../components/SummaryEditor";
import { ResumeToolbar } from "../components/ResumeToolbar";
import { ResumesEmptyState } from "../components/ResumesEmptyState";
import { ResumeOptions, type ResumeStyle } from "../components/ResumeOptions";
import { GenerationPanel } from "../components/GenerationPanel";

const SECTION_KINDS: ExtraSectionKind[] = [
  "education",
  "training",
  "languages",
  "skills",
];

interface ResumesPageProps {
  interview: InterviewState;
  mode: Mode;
  depth: Depth;
  onDepthChange: (depth: Depth) => void;
  metrics: PrototypeMetrics;
  dismissedGapIds: Set<string>;
  onDismissGap: (gapId: string) => void;
  onNavigate: (view: View) => void;
  /** Demo only: how the demo resume looks. */
  resumeStyle: ResumeStyle;
  onResumeStyle: (style: ResumeStyle) => void;
}

/**
 * The resume as a document: a live A4 preview generated from the
 * confirmed profile evidence, with PDF download above the sheet, a
 * stale hint when the profile changed after the last download, and
 * Guided Build offers beside it for the important gaps the draft
 * still shows. Gaps are marked in the sheet, never invented away.
 * A discreet prototype metrics panel closes the page.
 */
export function ResumesPage({
  interview,
  mode,
  depth,
  onDepthChange,
  metrics,
  dismissedGapIds,
  onDismissGap,
  onNavigate,
  resumeStyle,
  onResumeStyle,
}: ResumesPageProps) {
  const { language, t } = useLanguage();
  const experiences = interview.confirmedExperiences;
  // Sections alone are enough to generate: students and first-time
  // job seekers may have education and skills before any work
  // experience. Only a fully empty profile sees the empty state.
  const sectionCount = sectionEntryCount(interview.extraSections);
  const hasResumeContent =
    experiences.length > 0 || hasSectionEntries(interview.extraSections);
  const [downloading, setDownloading] = useState(false);
  const [editingSummary, setEditingSummary] = useState(false);
  const [activeGap, setActiveGap] = useState<Gap | null>(null);

  // The summary is composed from confirmed facts until the user edits
  // it; an edited summary persists until regenerated. Editing it is a
  // document change, not a profile change, so it never triggers the
  // stale hint by itself.
  // The summary and document headings follow the content language
  // when known, so the sheet never mixes languages.
  const docLanguage = interview.contentLanguage ?? language;
  const doc = docLanguage === "pt" ? pt : en;
  const summary =
    interview.summaryOverride ?? composeSummary(experiences, docLanguage);

  const gaps = useMemo(
    () => detectGaps(experiences, language),
    [experiences, language],
  );
  const offers = gaps.filter((gap) => !dismissedGapIds.has(gap.id));
  const activeExperience = activeGap
    ? experiences.find((experience) => experience.id === activeGap.experienceId)
    : undefined;

  const stale =
    interview.lastGeneratedAt !== null &&
    interview.lastProfileChangeAt !== null &&
    interview.lastProfileChangeAt > interview.lastGeneratedAt;

  // Only Demo offers these choices; Real mode keeps the plain sheet.
  const serif = mode === "demo" && resumeStyle.serif;
  const shownSummary =
    mode === "demo" && !resumeStyle.includeSummary ? "" : summary;
  const contact = interview.contact
    ? [interview.contact.location, interview.contact.email]
        .filter(Boolean)
        .join(" | ")
    : "";
  const emptySections = [
    ...(experiences.length === 0 ? [t("profile.sectionWork")] : []),
    ...SECTION_KINDS.filter(
      (kind) => interview.extraSections[kind].length === 0,
    ).map((kind) => t(`section.${kind}`)),
  ];

  const labels: ResumePdfLabels = {
    name: interview.candidateName ?? t("preview.yourName"),
    tagline: interview.tagline,
    contact,
    serif,
    summaryHeading: doc["resumes.summaryHeading"],
    summary: shownSummary,
    experienceHeading: doc["resumes.pdfExperience"],
    sections: SECTION_KINDS.map((kind) => ({
      heading: doc[`section.${kind}`],
      entries: interview.extraSections[kind],
    })),
    footer: doc["resumes.pdfFooter"],
  };

  const saveFile = (blob: Blob, extension: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const slug = (interview.candidateName ?? "Resume")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const suffix = docLanguage === "pt" ? "Curriculo" : "Resume";
    link.download = `${slug}-${suffix}.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const download = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      saveFile(await generateResumePdf(experiences, labels), "pdf");
      interview.markResumeGenerated();
    } finally {
      setDownloading(false);
    }
  };

  const downloadText = () =>
    saveFile(
      new Blob([resumeAsText(experiences, labels)], {
        type: "text/plain;charset=utf-8",
      }),
      "txt",
    );

  const acceptOffer = (gap: Gap) => {
    metrics.recordOfferAccepted();
    setActiveGap(gap);
  };

  const dismissOffer = (gap: Gap) => {
    metrics.recordOfferDismissed();
    onDismissGap(gap.id);
    if (activeGap?.id === gap.id) setActiveGap(null);
  };

  const closeGuided = (dismissed: boolean) => {
    if (dismissed && activeGap) dismissOffer(activeGap);
    setActiveGap(null);
  };

  return (
    <>
      <PageHeader
        eyebrowKey="resumes.eyebrow"
        titleKey="resumes.title"
        subtitleKey="resumes.subtitle"
      />
      <DepthControl
        depth={depth}
        onChange={(next) => {
          onDepthChange(next);
          if (next === "guided") onNavigate("interviews");
        }}
      />
      {!hasResumeContent ? (
        <div className="flex max-w-2xl flex-col gap-5">
          <ResumesEmptyState
            onGoToInterview={() => onNavigate("interviews")}
          />
          <MetricsPanel metrics={metrics} />
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="mx-auto w-full max-w-[760px]">
            <ResumeToolbar
              includedCount={experiences.length}
              sectionCount={sectionCount}
              downloading={downloading}
              onEditSummary={() => setEditingSummary(true)}
              onRegenerateSummary={() => {
                interview.setSummaryOverride(null);
                setEditingSummary(false);
              }}
              onDownload={() => void download()}
            />

            {editingSummary && (
              <SummaryEditor
                summary={summary}
                onSave={(value) => {
                  interview.setSummaryOverride(value);
                  setEditingSummary(false);
                }}
                onCancel={() => setEditingSummary(false)}
              />
            )}

            {stale && (
              <p
                role="status"
                className="mb-4 flex items-start gap-2 rounded-xl border border-warning/50 bg-warning/10 px-4 py-3 text-sm"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden
                />
                <span>{t("resumes.stale")}</span>
              </p>
            )}

            <ResumePreview
              experiences={experiences}
              name={interview.candidateName}
              tagline={interview.tagline}
              sections={interview.extraSections}
              docLanguage={interview.contentLanguage}
              summary={shownSummary}
              contact={contact}
              serif={serif}
              gaps={gaps}
            />

            {emptySections.length > 0 && (
              <p
                data-testid="resume-left-out"
                className="mt-4 text-sm leading-relaxed text-muted-foreground"
              >
                {t("resumes.leftOut", { sections: emptySections.join(", ") })}{" "}
                {experiences.length === 0 && t("resumes.workOptional")}
              </p>
            )}
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              {t("resumes.previewNote")}{" "}
              {mode === "demo" && t("resumes.prototypeNote")}
            </p>
            {mode === "real" && (
              <div className="mt-4">
                <GenerationPanel interview={interview} />
              </div>
            )}
            <div className="mt-4">
              <MetricsPanel metrics={metrics} />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {mode === "demo" && (
              <ResumeOptions
                style={resumeStyle}
                onChange={onResumeStyle}
                onDownloadText={downloadText}
              />
            )}
            {activeGap && activeExperience && (
              <GuidedSession
                key={activeGap.id}
                gap={activeGap}
                experience={activeExperience}
                onUpdateFact={interview.updateConfirmedFact}
                onQuestionAnswered={metrics.recordQuestionAnswered}
                onClose={closeGuided}
              />
            )}
            <GapOffers
              gaps={offers}
              onAccept={acceptOffer}
              onDismiss={dismissOffer}
              onShown={metrics.recordOffersShown}
            />
          </div>

          <div className="fixed inset-x-0 bottom-[76px] z-30 px-4 md:hidden">
            <button
              type="button"
              onClick={() => void download()}
              disabled={downloading}
              data-testid="download-pdf-mobile"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden />
              {t("resumes.downloadPdf")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
