import { Download, Pencil, RefreshCw } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

interface ResumeToolbarProps {
  includedCount: number;
  /** Confirmed section entries, shown when there is no experience. */
  sectionCount?: number;
  downloading: boolean;
  onEditSummary: () => void;
  onRegenerateSummary: () => void;
  onDownload: () => void;
}

/** Actions above the resume sheet: summary edit, regenerate, download. */
export function ResumeToolbar({
  includedCount,
  sectionCount = 0,
  downloading,
  onEditSummary,
  onRegenerateSummary,
  onDownload,
}: ResumeToolbarProps) {
  const { t } = useLanguage();
  const bordered =
    "inline-flex items-center gap-1.5 rounded-lg border bg-card px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-accent";

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        {includedCount > 0
          ? t("resumes.includedCount", { count: includedCount })
          : t("resumes.includedSections", { count: sectionCount })}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onEditSummary} className={bordered}>
          <Pencil className="h-4 w-4" aria-hidden />
          {t("resumes.editSummary")}
        </button>
        <button
          type="button"
          onClick={onRegenerateSummary}
          className={bordered}
        >
          <RefreshCw className="h-4 w-4" aria-hidden />
          {t("resumes.regenerateSummary")}
        </button>
        <button
          type="button"
          onClick={onDownload}
          disabled={downloading}
          data-testid="download-pdf"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Download className="h-4 w-4" aria-hidden />
          {t("resumes.downloadPdf")}
        </button>
      </div>
    </div>
  );
}
