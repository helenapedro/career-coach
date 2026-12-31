import type { ImportPayload } from "../types";
import { cleanSections, sectionEntryCount } from "../types";
import { useLanguage } from "../i18n/LanguageContext";

/** How many findings still wait for the user's decision. */
export function ReviewCount({ payload }: { payload: ImportPayload }) {
  const { t } = useLanguage();
  return (
    <span
      data-testid="review-count"
      className="mt-4 inline-block rounded-full bg-warning/20 px-3 py-1 text-xs font-semibold text-amber-800"
    >
      {t("quick.toReview", {
        count:
          payload.experiences.length +
          sectionEntryCount(cleanSections(payload.sections)),
      })}
    </span>
  );
}
