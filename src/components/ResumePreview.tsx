import {
  emptyExtraSections,
  responsibilityBullets,
  type ConfirmedExperience,
  type ExtraSectionKind,
  type ExtraSections,
  type Facts,
  type PendingImport,
  type Language,
} from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import { en, type TranslationKey } from "../i18n/en";
import { pt } from "../i18n/pt";
import { gapsForExperience, type Gap, type GapKind } from "../services/gaps";

export interface ResumePreviewProps {
  experiences: ConfirmedExperience[];
  /** Candidate name for the header; null shows an honest placeholder. */
  name?: string | null;
  /** Role or focus line under the name, when imported. */
  tagline?: string | null;
  /** Education, training, languages, and skills sections. */
  sections?: ExtraSections;
  /**
   * Document language for section headings, following the content
   * language when known so the sheet never mixes languages.
   */
  docLanguage?: Language | null;
  /** Professional Summary text, composed or user-edited. */
  summary: string;
  /** Important gaps, marked in the sheet where they occur. */
  gaps?: Gap[];
  /**
   * The experience currently being collected in the interview. It is
   * shown dashed with a pending label and solidifies on confirmation:
   * show progress through results, not through a checklist.
   */
  pending?: Facts | null;
  /** Quick Build findings under review: dashed until confirmed. */
  pendingImport?: PendingImport | null;
  /** Demo only: contact line under the header. */
  contact?: string;
  /** Demo only: serif document font. */
  serif?: boolean;
  /** Base font size in px; the sheet scales from it in em units. */
  baseSize?: number;
  /** Sheet max width in px; the expanded view zooms past 760. */
  maxWidth?: number;
}

const GAP_MARKERS: Partial<Record<GapKind, TranslationKey>> = {
  missingDates: "gap.markerDates",
  missingTitle: "gap.markerTitle",
  missingEmployer: "gap.markerEmployer",
};

/**
 * Live document preview of the resume, rendered from the confirmed
 * experiences plus, on the Interviews page, the in-progress one. This
 * is the document view over the profile evidence: edit the profile
 * and the sheet updates immediately. Gaps are marked as gaps with
 * muted prompts, never filled with invented content. Layout follows
 * the house template spirit, like the mock PDF, and scales from the
 * base font size so the same sheet works full-size on Resumes and
 * beside the chat on Interviews.
 */
const SECTION_HEADING_KEYS: Record<ExtraSectionKind, TranslationKey> = {
  education: "section.education",
  training: "section.training",
  languages: "section.languages",
  skills: "section.skills",
};

export function ResumePreview({
  experiences,
  name = null,
  tagline: taglineProp = null,
  sections = emptyExtraSections(),
  docLanguage = null,
  summary,
  gaps = [],
  pending = null,
  pendingImport = null,
  contact = "",
  serif = false,
  baseSize = 14,
  maxWidth = 760,
}: ResumePreviewProps) {
  const { t } = useLanguage();
  const doc = docLanguage === "pt" ? pt : docLanguage === "en" ? en : null;
  const docT = (key: TranslationKey) => (doc ? doc[key] : t(key));
  const tagline =
    taglineProp ?? experiences[0]?.jobTitle ?? pending?.jobTitle;
  const pendingJobs = [
    ...(pending ? [pending] : []),
    ...(pendingImport?.experiences ?? []),
  ];
  // Entries already on the profile are shown once, as confirmed.
  const pendingEntries = (kind: ExtraSectionKind) =>
    (pendingImport?.sections[kind] ?? []).filter(
      (entry) =>
        entry.trim() &&
        !sections[kind].some(
          (known) => known.toLowerCase() === entry.trim().toLowerCase(),
        ),
    );
  const kinds = (Object.keys(SECTION_HEADING_KEYS) as ExtraSectionKind[]).filter(
    (kind) => sections[kind].length > 0 || pendingEntries(kind).length > 0,
  );
  const hasExperience = experiences.length > 0 || pendingJobs.length > 0;
  const hasContent = hasExperience || kinds.length > 0;

  const gapMarker = (kind: GapKind) => (
    <p
      key={kind}
      data-testid={`gap-marker-${kind}`}
      className="mt-[0.4em] text-[0.82em] font-medium italic text-amber-700"
    >
      {t(GAP_MARKERS[kind] as TranslationKey)}
    </p>
  );

  const bullets = (value: string | null) =>
    value ? (
      <ul className="mt-[0.5em] list-disc space-y-[0.25em] pl-[1.4em] text-[1em] leading-relaxed">
        {responsibilityBullets(value).map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    ) : null;

  const heading = (facts: Facts, kinds: GapKind[]) => (
    <div className="flex flex-wrap items-baseline justify-between gap-x-[1em]">
      <h4 className="text-[1.07em] font-semibold">
        {kinds.includes("missingTitle") && (
          <span className="font-medium italic text-amber-700">
            {t("gap.markerTitle")}
            {facts.employer ? ", " : ""}
          </span>
        )}
        {facts.jobTitle ? `${facts.jobTitle}, ` : ""}
        {kinds.includes("missingEmployer") && (
          <span className="font-medium italic text-amber-700">
            {t("gap.markerEmployer")}
          </span>
        )}
        {facts.employer}
      </h4>
      {facts.startDate && !kinds.includes("missingDates") && (
        <p className="text-[1em] text-slate-500">
          {facts.startDate}
          {facts.endDate ? ` - ${facts.endDate}` : ""}
        </p>
      )}
    </div>
  );

  return (
    <div
      className="mx-auto w-full [container-type:inline-size]"
      style={{ maxWidth }}
    >
    <div
      data-testid="resume-preview"
      // True document scaling: the sheet is designed at 760px wide,
      // so the base font shrinks with the container on small screens
      // instead of clipping content out of the A4 ratio.
      style={{ fontSize: `min(${baseSize}px, ${(baseSize / 7.6).toFixed(3)}cqw)` }}
      className={`aspect-[210/297] w-full break-words bg-white px-[3.4em] py-[3.4em] text-slate-800 shadow-[0_10px_40px_rgba(30,58,95,0.18)] ring-1 ring-border ${serif ? "font-serif" : ""}`}
    >
      <h2
        data-testid="resume-name"
        className="text-[1.86em] font-bold uppercase tracking-wide text-primary"
      >
        {name ?? t("preview.yourName")}
      </h2>
      {tagline && (
        <p className="mt-[0.3em] text-[1.07em] text-slate-500">{tagline}</p>
      )}
      {contact && (
        <p className="mt-[0.3em] text-[0.93em] text-slate-500">{contact}</p>
      )}
      <div className="mt-[1em] border-b-2 border-primary" />

      {!hasContent && (
        <p className="mt-[2.5em] text-[1em] italic leading-relaxed text-slate-400">
          {t("preview.draftEmpty")}
        </p>
      )}

      {summary && (
        <>
          <h3 className="mt-[2em] text-[1.07em] font-bold uppercase tracking-[0.08em] text-primary">
            {docT("resumes.summaryHeading")}
          </h3>
          <div className="mt-[0.4em] border-b border-primary/60" />
          <p
            data-testid="resume-summary"
            className="mt-[0.85em] text-[1em] leading-relaxed"
          >
            {summary}
          </p>
        </>
      )}

      {hasExperience && (
        <>
          <h3 className="mt-[2em] text-[1.07em] font-bold uppercase tracking-[0.08em] text-primary">
            {docT("resumes.pdfExperience")}
          </h3>
          <div className="mt-[0.4em] border-b border-primary/60" />
        </>
      )}

      {experiences.map((experience) => {
        const kinds = gapsForExperience(gaps, experience.id);
        return (
          <article key={experience.id} className="mt-[1.4em]">
            {heading(experience, kinds)}
            {kinds.includes("missingDates") && gapMarker("missingDates")}
            {bullets(experience.responsibilities)}
            {kinds.includes("thinResponsibilities") && (
              <p
                data-testid="gap-marker-thinResponsibilities"
                className="mt-[0.4em] text-[0.82em] font-medium italic text-amber-700"
              >
                {t("gap.markerThin")}
              </p>
            )}
          </article>
        );
      })}

      {pendingJobs.map((job, index) => (
        <article
          key={`pending-${index}`}
          data-testid="preview-pending"
          className="mt-[1.4em] rounded-[0.6em] border-2 border-dashed border-amber-400/80 bg-amber-50/70 p-[0.9em]"
        >
          <p className="mb-[0.5em] inline-block rounded-full bg-warning/20 px-[0.7em] py-[0.15em] text-[0.78em] font-semibold text-amber-800">
            {t("preview.pending")}
          </p>
          {heading(job, [])}
          {bullets(job.responsibilities)}
        </article>
      ))}

      {kinds.map((kind) => (
          <div key={kind} data-testid={`resume-section-${kind}`}>
            <h3 className="mt-[2em] text-[1.07em] font-bold uppercase tracking-[0.08em] text-primary">
              {docT(SECTION_HEADING_KEYS[kind])}
            </h3>
            <div className="mt-[0.4em] border-b border-primary/60" />
            <ul className="mt-[0.85em] list-disc space-y-[0.25em] pl-[1.4em] text-[1em] leading-relaxed">
              {sections[kind].map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
              {pendingEntries(kind).map((entry, index) => (
                <li
                  key={`pending-${index}`}
                  data-testid="preview-pending-entry"
                  className="rounded-[0.3em] border border-dashed border-amber-400 bg-amber-50/70 px-[0.4em]"
                >
                  {entry} <em className="text-amber-800">({t("preview.pending")})</em>
                </li>
              ))}
            </ul>
          </div>
        ))}

      <p className="mt-[2.8em] text-[0.79em] text-slate-400">
        {t("resumes.pdfFooter")}
      </p>
    </div>
    </div>
  );
}
