import { useEffect, useState } from "react";
import { FileText, Globe, Sparkles } from "lucide-react";
import {
  cleanSections,
  emptyExtraSections,
  emptyFacts,
  hasImportContent,
  hasSectionEntries,
  type ImportPayload,
} from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import {
  firstJobSample,
  parseImport,
  sampleResume,
} from "../services/resumeParser";
import { ClearTextButton } from "./ClearTextButton";
import { ImportReview, type ImportPart } from "./ImportReview";
import { ReviewCount } from "./ReviewCount";

interface QuickBuildProps {
  /** True when a draft already exists; pasting adds to it. */
  hasDraft: boolean;
  onImport: (payload: ImportPayload) => void;
  /** Saves one finding while the others stay under review. */
  onImportPart: (payload: ImportPayload) => void;
  /** Findings under review, for the live preview. */
  onPending: (payload: ImportPayload | null) => void;
}

type Stage = "paste" | "review" | "fallback";

/**
 * Quick Build entry: paste resume text, review what was understood
 * with every field editable and low-confidence warnings visible,
 * and confirm once for the whole import. Don't interrogate,
 * understand. When the content language differs from the interface,
 * a dismissible banner offers to switch; the summary follows the
 * content either way. When nothing structured can be read, the
 * fallback asks only for name, job title, and employer inline,
 * keeping the rest of the pasted text as the responsibilities and any
 * sections that were read. Gaps the text leaves behind become Guided Build
 * offers on the draft, never invented content.
 */
export function QuickBuild({
  hasDraft,
  onImport,
  onImportPart,
  onPending,
}: QuickBuildProps) {
  const { language, setLanguage, t } = useLanguage();
  const [text, setText] = useState("");
  const [stage, setStage] = useState<Stage>("paste");
  const [payload, setPayload] = useState<ImportPayload | null>(null);
  const [langBannerDismissed, setLangBannerDismissed] = useState(false);
  const [fallbackTitle, setFallbackTitle] = useState("");
  const [fallbackEmployer, setFallbackEmployer] = useState("");

  const build = () => {
    const result = parseImport(text, language);
    setPayload(result);
    setLangBannerDismissed(false);
    setStage(
      result.experiences.length > 0 || hasSectionEntries(result.sections)
        ? "review"
        : "fallback",
    );
  };

  useEffect(() => {
    onPending(stage === "review" ? payload : null);
    return () => onPending(null);
  }, [onPending, payload, stage]);

  const confirmPart = (part: ImportPart) => {
    if (!payload) return;
    const none = { experiences: [], sections: emptyExtraSections() };
    const rest: ImportPayload =
      "experience" in part
        ? {
            ...payload,
            experiences: payload.experiences.filter(
              (_, index) => index !== part.experience,
            ),
          }
        : {
            ...payload,
            sections: { ...payload.sections, [part.section]: [] },
          };
    onImportPart(
      "experience" in part
        ? {
            ...payload,
            ...none,
            experiences: [payload.experiences[part.experience]],
          }
        : {
            ...payload,
            ...none,
            sections: {
              ...none.sections,
              [part.section]: cleanSections(payload.sections)[part.section],
            },
          },
    );
    setPayload(rest);
    if (!hasImportContent(rest)) {
      setText("");
      setStage("paste");
    }
  };

  const confirmFallback = () => {
    if (!payload) return;
    onImport({
      ...payload,
      experiences: [
        {
          ...emptyFacts(),
          employer: fallbackEmployer.trim() || null,
          jobTitle: fallbackTitle.trim() || null,
          responsibilities: payload.leftover || null,
        },
      ],
    });
  };

  const showLangBanner =
    payload !== null &&
    payload.contentLanguage !== null &&
    payload.contentLanguage !== language &&
    !langBannerDismissed;

  const langBanner = showLangBanner && payload?.contentLanguage && (
    <div
      data-testid="language-banner"
      className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-primary/25 bg-accent/50 px-4 py-3 text-sm"
    >
      <Globe className="h-4 w-4 shrink-0 text-primary" aria-hidden />
      <span className="min-w-0 flex-1">
        {t(
          payload.contentLanguage === "pt"
            ? "quick.langBannerPt"
            : "quick.langBannerEn",
        )}
      </span>
      <button
        type="button"
        data-testid="language-switch"
        onClick={() => {
          if (payload.contentLanguage) setLanguage(payload.contentLanguage);
          setLangBannerDismissed(true);
        }}
        className="rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        {t("quick.langSwitch")}
      </button>
      <button
        type="button"
        data-testid="language-dismiss"
        onClick={() => setLangBannerDismissed(true)}
        className="rounded-lg border bg-card px-3.5 py-2 text-[13px] font-medium transition-colors hover:bg-accent"
      >
        {t("quick.langDismiss")}
      </button>
    </div>
  );

  return (
    <section
      data-testid="quick-build"
      className="rounded-2xl border bg-card p-5 shadow-sm md:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
        <h2 className="text-[15px] font-semibold">{t("quick.title")}</h2>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {hasDraft ? t("quick.addMore") : t("quick.body")}
      </p>

      {stage === "paste" && (
        <>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={10}
            placeholder={t("quick.placeholder")}
            aria-label={t("quick.placeholder")}
            data-testid="quick-text"
            className="mt-4 w-full rounded-xl border bg-background px-3.5 py-3 font-mono text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-ring/40"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={build}
              disabled={text.trim().length === 0}
              data-testid="quick-build-button"
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {t("quick.build")}
            </button>
            <button
              type="button"
              onClick={() => setText(sampleResume(language))}
              data-testid="quick-sample"
              className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
            >
              <FileText className="h-4 w-4" aria-hidden />
              {t("quick.sample")}
            </button>
            <button
              type="button"
              onClick={() => setText(firstJobSample(language))}
              data-testid="quick-sample-first-job"
              className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
            >
              <FileText className="h-4 w-4" aria-hidden />
              {t("quick.sampleFirstJob")}
            </button>
            <ClearTextButton text={text} onChange={setText} />
          </div>
        </>
      )}

      {stage === "review" && payload && (
        <>
          {langBanner}
          <ReviewCount payload={payload} />
          <p className="mt-2 text-sm font-medium" role="status">
            {payload.experiences.length > 0
              ? t("quick.found", { count: payload.experiences.length })
              : t("quick.foundSectionsOnly")}
          </p>
          <ImportReview
            payload={payload}
            onChange={setPayload}
            onConfirmPart={confirmPart}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onImport(payload)}
              disabled={!hasImportContent(payload)}
              data-testid="quick-confirm"
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {t("quick.confirm")}
            </button>
            {/* The text may still describe a job the parser missed. */}
            {payload.experiences.length === 0 && (
              <button
                type="button"
                onClick={() => setStage("fallback")}
                data-testid="quick-add-role"
                className="rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
              >
                {t("quick.addRole")}
              </button>
            )}
            <button
              type="button"
              onClick={() => setStage("paste")}
              className="rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
            >
              {t("quick.editText")}
            </button>
          </div>
        </>
      )}

      {stage === "fallback" && payload && (
        <>
          {langBanner}
          <h3 className="mt-4 text-sm font-semibold">
            {t("quick.fallbackTitle")}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {t("quick.fallbackBody")}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block text-[13px] font-semibold">
              {t("quick.name")}
              <input
                value={payload.name ?? ""}
                onChange={(event) =>
                  setPayload({ ...payload, name: event.target.value || null })
                }
                data-testid="quick-fallback-name"
                className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring/40"
              />
            </label>
            <label className="block text-[13px] font-semibold">
              {t("fact.jobTitle")}
              <input
                value={fallbackTitle}
                onChange={(event) => setFallbackTitle(event.target.value)}
                data-testid="quick-fallback-title"
                className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring/40"
              />
            </label>
            <label className="block text-[13px] font-semibold">
              {t("fact.employer")}
              <input
                value={fallbackEmployer}
                onChange={(event) => setFallbackEmployer(event.target.value)}
                data-testid="quick-fallback-employer"
                className="mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring/40"
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={confirmFallback}
              data-testid="quick-fallback-confirm"
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {t("quick.confirm")}
            </button>
            <button
              type="button"
              onClick={() => setStage("paste")}
              className="rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
            >
              {t("quick.editText")}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
