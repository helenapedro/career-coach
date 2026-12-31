import { useLanguage } from "../i18n/LanguageContext";

/** Marks a feature that exists in Demo mode only and is never saved. */
export function DemoTag() {
  const { t } = useLanguage();
  return (
    <span
      title={t("demo.tagHint")}
      className="inline-block whitespace-nowrap rounded-full bg-warning/20 px-2 py-0.5 text-[11px] font-semibold text-amber-800"
    >
      {t("demo.tag")}
    </span>
  );
}
