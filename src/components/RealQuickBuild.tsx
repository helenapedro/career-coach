import { useEffect, useState } from "react";
import { Globe, Sparkles } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import {
  MAX_IMPORT_TEXT,
  useRealQuickBuild,
  type RealQuickBuildActions,
} from "../hooks/useRealQuickBuild";
import { hasImportContent, type ImportPayload } from "../types";
import { ClearTextButton } from "./ClearTextButton";
import { ImportReview } from "./ImportReview";
import { ReviewCount } from "./ReviewCount";

interface RealQuickBuildProps extends RealQuickBuildActions {
  hasDraft: boolean;
  onGoGuided: () => void;
  onSeeDraft: () => void;
  /** Findings under review, for the live preview. */
  onPending: (payload: ImportPayload | null) => void;
}

const primaryClass =
  "rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50";
const secondaryClass =
  "rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent disabled:opacity-50";

/**
 * Quick Build in Real mode: paste text, review what the backend
 * understood with every field editable, confirm once, and the
 * confirmed experiences and section entries (education, training,
 * languages, skills) are saved to the real profile.
 */
export function RealQuickBuild(props: RealQuickBuildProps) {
  const { language, setLanguage, t } = useLanguage();
  const quick = useRealQuickBuild(props);
  const [langDismissed, setLangDismissed] = useState(false);
  const { stage, payload, done } = quick;
  const { onPending } = props;
  useEffect(() => {
    onPending(stage === "review" ? payload : null);
    return () => onPending(null);
  }, [onPending, payload, stage]);
  const showLangBanner =
    quick.contentLanguage !== null &&
    quick.contentLanguage !== language &&
    !langDismissed &&
    (stage === "review" || stage === "empty");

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
        {props.hasDraft ? t("quick.addMore") : t("quick.body")}
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        {t("quick.realNote")}
      </p>

      {quick.error && (
        <p
          role="alert"
          data-testid="quick-error"
          className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {quick.error}
          {quick.generalErrors.map((message) => (
            <span key={message} className="mt-1 block">
              {message}
            </span>
          ))}
        </p>
      )}
      {showLangBanner && (
        <div
          data-testid="language-banner"
          className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-primary/25 bg-accent/50 px-4 py-3 text-sm"
        >
          <Globe className="h-4 w-4 shrink-0 text-primary" aria-hidden />
          <span className="min-w-0 flex-1">
            {t(
              quick.contentLanguage === "pt"
                ? "quick.langBannerPt"
                : "quick.langBannerEn",
            )}
          </span>
          <button
            type="button"
            data-testid="language-switch"
            onClick={() => {
              if (quick.contentLanguage)
                setLanguage(quick.contentLanguage);
              setLangDismissed(true);
            }}
            className="rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground hover:opacity-90"
          >
            {t("quick.langSwitch")}
          </button>
          <button
            type="button"
            data-testid="language-dismiss"
            onClick={() => setLangDismissed(true)}
            className="rounded-lg border bg-card px-3.5 py-2 text-[13px] font-medium hover:bg-accent"
          >
            {t("quick.langDismiss")}
          </button>
        </div>
      )}

      {stage === "paste" && (
        <>
          <textarea
            value={quick.text}
            onChange={(event) => quick.setText(event.target.value)}
            rows={10}
            placeholder={t("quick.placeholder")}
            aria-label={t("quick.placeholder")}
            data-testid="quick-text"
            className="mt-4 w-full rounded-xl border bg-background px-3.5 py-3 font-mono text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-ring/40"
          />
          <p className="mt-1 text-right text-xs text-muted-foreground">
            {quick.text.length} / {MAX_IMPORT_TEXT}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLangDismissed(false);
                void quick.build();
              }}
              disabled={quick.busy !== null || quick.text.trim().length === 0}
              data-testid="quick-build-button"
              className={primaryClass}
            >
              {quick.busy === "importing"
                ? t("quick.importing")
                : t("quick.build")}
            </button>
            <ClearTextButton
              text={quick.text}
              onChange={quick.setText}
              disabled={quick.busy !== null}
            />
            {quick.waiting && (
              <span role="status" className="text-sm text-muted-foreground">
                {t("quick.waitingImport")}
              </span>
            )}
          </div>
        </>
      )}

      {stage === "review" && payload && (
        <>
          <ReviewCount payload={payload} />
          <p className="mt-2 text-sm font-medium" role="status">
            {payload.experiences.length > 0
              ? t("quick.found", { count: payload.experiences.length })
              : t("quick.foundSectionsOnly")}
          </p>
          <ImportReview
            payload={payload}
            onChange={quick.setPayload}
            hideIdentity
            fieldErrors={quick.fieldErrors}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void quick.confirm()}
              disabled={quick.busy !== null || !hasImportContent(payload)}
              data-testid="quick-confirm"
              className={primaryClass}
            >
              {quick.busy === "confirming"
                ? t("quick.confirming")
                : t("quick.confirm")}
            </button>
            <button
              type="button"
              onClick={() => quick.setStage("paste")}
              disabled={quick.busy !== null}
              className={secondaryClass}
            >
              {t("quick.editText")}
            </button>
          </div>
        </>
      )}

      {stage === "empty" && (
        <div data-testid="quick-empty" className="mt-4">
          <h3 className="text-sm font-semibold">{t("quick.emptyTitle")}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {t("quick.emptyBody")}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={props.onGoGuided}
              data-testid="quick-empty-guided"
              className={primaryClass}
            >
              {t("real.goGuided")}
            </button>
            <button
              type="button"
              onClick={() => quick.setStage("paste")}
              className={secondaryClass}
            >
              {t("quick.editText")}
            </button>
          </div>
        </div>
      )}

      {stage === "done" && done && (
        <div data-testid="quick-done" className="mt-4">
          <h3 className="text-sm font-semibold">{t("quick.doneTitle")}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {done.already
              ? t("quick.doneAlready")
              : t("quick.doneBody", { count: done.confirmed })}
            {done.skipped > 0 &&
              ` ${t("quick.doneSkipped", { count: done.skipped })}`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={props.onSeeDraft}
              data-testid="quick-see-draft"
              className={primaryClass}
            >
              {t("quick.seeDraft")}
            </button>
            <button
              type="button"
              onClick={quick.reset}
              data-testid="quick-paste-more"
              className={secondaryClass}
            >
              {t("quick.pasteMore")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
