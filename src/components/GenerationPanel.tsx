import { ExternalLink, FileUp, Loader2 } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import type { InterviewState } from "../hooks/useInterview";
import { hasSectionEntries } from "../types";

/**
 * Real mode resume generation: starts the backend background job,
 * polls it, and links to My Resumes on the production site when the
 * PDF lands there. The local sheet stays a preview.
 */
export function GenerationPanel({ interview }: { interview: InterviewState }) {
  const { t } = useLanguage();
  const generation = interview.generation ?? {
    status: "idle" as const,
    errorDetail: null,
  };
  const busy =
    generation.status === "PENDING" || generation.status === "PROCESSING";

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <h2 className="text-[15px] font-semibold">{t("generation.title")}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {t("generation.body")}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-testid="generate-real"
          disabled={
            busy ||
            (interview.confirmedExperiences.length === 0 &&
              !hasSectionEntries(interview.extraSections))
          }
          onClick={interview.generateResume}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <FileUp className="h-4 w-4" aria-hidden />
          )}
          {t("generation.start")}
        </button>
        {generation.status === "PENDING" && (
          <span role="status" className="text-sm text-muted-foreground">
            {t("generation.pending")}
          </span>
        )}
        {generation.status === "PROCESSING" && (
          <span role="status" className="text-sm text-muted-foreground">
            {t("generation.processing")}
          </span>
        )}
        {generation.status === "DONE" && (
          <span role="status" className="flex items-center gap-3 text-sm">
            <span className="font-medium">{t("generation.done")}</span>
            <a
              href="https://feedback.hmpedro.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t("generation.open")}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          </span>
        )}
        {generation.status === "FAILED" && (
          <span role="alert" className="text-sm text-destructive">
            {t("generation.failed", {
              detail: generation.errorDetail ?? "",
            })}
          </span>
        )}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {t("generation.localNote")}
      </p>
    </section>
  );
}
