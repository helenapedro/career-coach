import { Gauge } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import type { PrototypeMetrics } from "../hooks/usePrototypeMetrics";

function formatDuration(ms: number): string {
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return `${minutes}m ${rest}s`;
}

/**
 * Discreet prototype instrument for Helena's product metrics at
 * session scale: first draft reached (the session view of the first
 * draft rate), time to first version, Guided offers accepted over
 * shown, dismissals, questions answered, and PDF downloads. In the
 * real platform these aggregate across users, with abandonment
 * measured where sessions end without a draft.
 */
export function MetricsPanel({ metrics }: { metrics: PrototypeMetrics }) {
  const { t } = useLanguage();
  const rows: { label: string; value: string }[] = [
    {
      label: t("metrics.draftReached"),
      value: metrics.firstDraftAt ? t("metrics.yes") : t("metrics.no"),
    },
    {
      label: t("metrics.timeToDraft"),
      value: metrics.firstDraftAt
        ? formatDuration(metrics.firstDraftAt - metrics.sessionStart)
        : t("metrics.no"),
    },
    {
      label: t("metrics.offers"),
      value: `${metrics.offersAccepted} / ${metrics.offersShown}`,
    },
    { label: t("metrics.dismissed"), value: String(metrics.offersDismissed) },
    { label: t("metrics.questions"), value: String(metrics.questionsAnswered) },
    { label: t("metrics.downloads"), value: String(metrics.pdfDownloads) },
  ];

  return (
    <section
      data-testid="metrics-panel"
      className="rounded-2xl border border-dashed bg-card/70 p-4"
    >
      <h2 className="flex items-center gap-2 text-[13px] font-semibold text-muted-foreground">
        <Gauge className="h-4 w-4" aria-hidden />
        {t("metrics.title")}
      </h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {row.label}
            </dt>
            <dd className="mt-0.5 text-sm font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        {t("metrics.note")}
      </p>
    </section>
  );
}
