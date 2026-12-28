import { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

interface SummaryEditorProps {
  summary: string;
  onSave: (value: string) => void;
  onCancel: () => void;
}

/**
 * Inline editor for the proposed Professional Summary. The summary is
 * composed only from confirmed facts; editing it is a document
 * change, not a profile change, so it never triggers the stale hint.
 */
export function SummaryEditor({
  summary,
  onSave,
  onCancel,
}: SummaryEditorProps) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(summary);

  return (
    <section className="mb-4 rounded-2xl border bg-card p-5 shadow-sm">
      <h2 className="text-sm font-semibold">
        {t("resumes.summaryHeading")}
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {t("resumes.summaryNote")}
      </p>
      <textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        rows={4}
        autoFocus
        aria-label={t("resumes.summaryHeading")}
        className="mt-3 w-full rounded-lg border bg-background px-3 py-2 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring/40"
      />
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => onSave(draft.trim())}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {t("profile.save")}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
        >
          {t("profile.cancel")}
        </button>
      </div>
    </section>
  );
}
