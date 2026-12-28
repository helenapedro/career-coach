import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";

interface PageHeaderProps {
  eyebrowKey: TranslationKey;
  titleKey: TranslationKey;
  subtitleKey: TranslationKey;
}

export function PageHeader({
  eyebrowKey,
  titleKey,
  subtitleKey,
}: PageHeaderProps) {
  const { t } = useLanguage();

  return (
    <div className="mb-6">
      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
        {t(eyebrowKey)}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
        {t(titleKey)}
      </h1>
      <p className="mt-1.5 text-[15px] text-muted-foreground">
        {t(subtitleKey)}
      </p>
    </div>
  );
}
