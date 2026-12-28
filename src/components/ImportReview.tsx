import { AlertTriangle } from "lucide-react";
import type {
  ExtraSectionKind,
  FactKey,
  ImportPayload,
} from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";
import {
  importWarnings,
  type ImportWarningKind,
} from "../services/confidence";

interface ImportReviewProps {
  payload: ImportPayload;
  onChange: (payload: ImportPayload) => void;
}

const WARNING_KEYS: Record<ImportWarningKind, TranslationKey> = {
  missingName: "quick.warnMissingName",
  longTitle: "quick.warnLongTitle",
  fragmentEmployer: "quick.warnFragmentEmployer",
  missingEmployer: "quick.warnMissingEmployer",
  missingDates: "quick.warnMissingDates",
};

const SECTION_KEYS: Record<ExtraSectionKind, TranslationKey> = {
  education: "quick.sectionEducation",
  training: "quick.sectionTraining",
  languages: "quick.sectionLanguages",
  skills: "quick.sectionSkills",
};

const inputClass =
  "mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring/40";

/**
 * Import review: everything Quick Build understood, editable inline
 * before the single batch confirmation. Low-confidence fields carry
 * warnings that invite correction and never block. This step is
 * what makes a heuristic parser safe on narrative text: identity,
 * sections, and fragment-looking fields are visible and fixable
 * before anything enters the profile.
 */
export function ImportReview({ payload, onChange }: ImportReviewProps) {
  const { t } = useLanguage();
  const warnings = importWarnings(
    payload.name,
    payload.experiences,
    payload.titleShortened,
  );

  const setExperience = (index: number, fact: FactKey, value: string) => {
    const experiences = payload.experiences.map((experience, i) =>
      i === index
        ? { ...experience, [fact]: value.trim() ? value : null }
        : experience,
    );
    onChange({ ...payload, experiences });
  };

  const field = (
    label: string,
    value: string,
    onValue: (value: string) => void,
    testId: string,
  ) => (
    <label className="block text-[13px] font-semibold">
      {label}
      <input
        value={value}
        onChange={(event) => onValue(event.target.value)}
        data-testid={testId}
        className={inputClass}
      />
    </label>
  );

  return (
    <div data-testid="import-review" className="mt-4 flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-semibold">{t("quick.reviewTitle")}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {t("quick.reviewBody")}
        </p>
      </div>

      {warnings.length > 0 && (
        <ul className="flex flex-col gap-2">
          {warnings.map((warning, index) => (
            <li
              key={`${warning.kind}-${index}`}
              data-testid={`import-warning-${warning.kind}`}
              className="flex items-start gap-2 rounded-xl border border-warning/50 bg-warning/10 px-3.5 py-2.5 text-[13px] leading-relaxed"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden
              />
              <span>{t(WARNING_KEYS[warning.kind])}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {field(
          t("quick.name"),
          payload.name ?? "",
          (value) => onChange({ ...payload, name: value || null }),
          "import-name",
        )}
        {field(
          t("quick.tagline"),
          payload.tagline ?? "",
          (value) => onChange({ ...payload, tagline: value || null }),
          "import-tagline",
        )}
      </div>

      {payload.experiences.map((experience, index) => (
        <fieldset
          key={index}
          className="rounded-xl bg-secondary p-3.5"
          data-testid={`import-experience-${index}`}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {field(
              t("fact.jobTitle"),
              experience.jobTitle ?? "",
              (value) => setExperience(index, "jobTitle", value),
              `import-title-${index}`,
            )}
            {field(
              t("fact.employer"),
              experience.employer ?? "",
              (value) => setExperience(index, "employer", value),
              `import-employer-${index}`,
            )}
            {field(
              t("fact.startDate"),
              experience.startDate ?? "",
              (value) => setExperience(index, "startDate", value),
              `import-start-${index}`,
            )}
            {field(
              t("fact.endDate"),
              experience.endDate ?? "",
              (value) => setExperience(index, "endDate", value),
              `import-end-${index}`,
            )}
          </div>
          <label className="mt-3 block text-[13px] font-semibold">
            {t("fact.responsibilities")}
            <textarea
              value={experience.responsibilities ?? ""}
              onChange={(event) =>
                setExperience(index, "responsibilities", event.target.value)
              }
              rows={4}
              data-testid={`import-responsibilities-${index}`}
              className={inputClass}
            />
          </label>
        </fieldset>
      ))}

      {(Object.keys(SECTION_KEYS) as ExtraSectionKind[])
        .filter((kind) => payload.sections[kind].length > 0)
        .map((kind) => (
          <label key={kind} className="block text-[13px] font-semibold">
            {t(SECTION_KEYS[kind])}
            <span className="ml-2 font-normal text-muted-foreground">
              {t("quick.sectionHint")}
            </span>
            <textarea
              value={payload.sections[kind].join("\n")}
              onChange={(event) =>
                onChange({
                  ...payload,
                  sections: {
                    ...payload.sections,
                    [kind]: event.target.value
                      .split("\n")
                      .map((entry) => entry.trim())
                      .filter(Boolean),
                  },
                })
              }
              rows={Math.min(5, Math.max(2, payload.sections[kind].length))}
              data-testid={`import-section-${kind}`}
              className={inputClass}
            />
          </label>
        ))}
    </div>
  );
}
