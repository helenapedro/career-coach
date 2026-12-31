import { FileText } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { DemoTag } from "./DemoTag";
import { PillGroup } from "./PillGroup";

/** How the demo resume looks. The backend PDF has no such options. */
export interface ResumeStyle {
  serif: boolean;
  includeSummary: boolean;
}

export function ResumeOptions({
  style,
  onChange,
  onDownloadText,
}: {
  style: ResumeStyle;
  onChange: (style: ResumeStyle) => void;
  onDownloadText: () => void;
}) {
  const { t } = useLanguage();
  return (
    <section
      data-testid="resume-options"
      className="rounded-2xl border bg-card p-4 shadow-sm"
    >
      <h2 className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        {t("options.title")}
        <DemoTag />
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {t("options.note")}
      </p>
      <p className="mb-2 mt-4 text-[13px] font-semibold">{t("options.font")}</p>
      <PillGroup
        label={t("options.font")}
        testId="font"
        value={style.serif ? "serif" : "sans"}
        options={[
          { value: "sans", label: t("options.sans") },
          { value: "serif", label: t("options.serif") },
        ]}
        onChange={(value) => onChange({ ...style, serif: value === "serif" })}
      />
      <label className="mt-4 flex items-center gap-2 text-[13px] font-semibold">
        <input
          type="checkbox"
          checked={style.includeSummary}
          onChange={(event) =>
            onChange({ ...style, includeSummary: event.target.checked })
          }
          data-testid="include-summary"
          className="h-4 w-4 accent-[hsl(var(--primary))]"
        />
        {t("options.summary")}
      </label>
      <button
        type="button"
        onClick={onDownloadText}
        data-testid="download-text"
        className="mt-4 inline-flex items-center gap-1.5 rounded-lg border bg-card px-3.5 py-2 text-[13px] font-medium transition-colors hover:bg-accent"
      >
        <FileText className="h-4 w-4" aria-hidden />
        {t("options.text")}
      </button>
    </section>
  );
}
