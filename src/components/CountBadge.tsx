import { useLanguage } from "../i18n/LanguageContext";

/** How many entries the profile holds, spelled out for screen readers. */
export function CountBadge({ count }: { count: number }) {
  const { t } = useLanguage();
  return (
    <span className="rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold leading-none text-primary-foreground">
      <span aria-hidden>{count}</span>
      <span className="sr-only">{t("nav.confirmedCount", { count })}</span>
    </span>
  );
}
