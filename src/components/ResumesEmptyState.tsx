import { FileText } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

/** Shown before the first draft exists: one clear next step. */
export function ResumesEmptyState({
  onGoToInterview,
}: {
  onGoToInterview: () => void;
}) {
  const { t } = useLanguage();
  return (
    <section className="rounded-2xl border bg-card p-6 shadow-sm">
      <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-accent-foreground">
        <FileText className="h-5 w-5" aria-hidden />
      </span>
      <h2 className="mt-4 text-lg font-semibold">{t("resumes.cardTitle")}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {t("resumes.cardBody")}
      </p>
      <button
        type="button"
        onClick={onGoToInterview}
        className="mt-5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        {t("profile.goToInterview")}
      </button>
    </section>
  );
}
