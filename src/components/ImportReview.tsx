import { AlertTriangle } from "lucide-react";
import type { ExtraSectionKind, FactKey, ImportPayload } from "../types";
import { DemoTag } from "./DemoTag";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";
import { importWarnings, type ImportWarningKind } from "../services/confidence";
import type { ImportFieldErrors } from "../services/textImport";

/** One experience by position, or one whole section. */
export type ImportPart = { experience: number } | { section: ExtraSectionKind };

interface ImportReviewProps {
  payload: ImportPayload;
  onChange: (payload: ImportPayload) => void;
  /**
   * Real mode: the backend import returns work experiences only, so
   * the name and tagline fields (which would not be saved) are hidden.
   */
  hideIdentity?: boolean;
  /**
   * Demo only: confirm one finding and leave the rest under review.
   * The API confirms an import as a whole.
   */
  onConfirmPart?: (part: ImportPart) => void;
  /** Backend confirmation errors, keyed "index:factKey". */
  fieldErrors?: ImportFieldErrors;
}

const WARNING_KEYS: Record<ImportWarningKind, TranslationKey> = {
  missingName: "quick.warnMissingName",
  longTitle: "quick.warnLongTitle",
  fragmentEmployer: "quick.warnFragmentEmployer",
  missingEmployer: "quick.warnMissingEmployer",
  missingTitle: "quick.warnMissingTitle",
  missingDates: "quick.warnMissingDates",
  missingResponsibilities: "quick.warnMissingResponsibilities",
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
export function ImportReview({
  payload,
  onChange,
  hideIdentity = false,
  onConfirmPart,
  fieldErrors = {},
}: ImportReviewProps) {
  const { t } = useLanguage();
  const warnings = importWarnings(
    hideIdentity ? "known" : payload.name,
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

  const fieldError = (index: number, fact: FactKey) =>
    fieldErrors[`${index}:${fact}`];

  const errorNote = (index: number, fact: FactKey) => {
    const message = fieldError(index, fact);
    return message ? (
      <span
        role="alert"
        data-testid={`import-error-${index}-${fact}`}
        className="mt-1.5 block text-[13px] font-medium text-red-700"
      >
        {message}
      </span>
    ) : null;
  };

  const field = (
    label: string,
    value: string,
    onValue: (value: string) => void,
    testId: string,
    error?: string,
  ) => (
    <label className="block text-[13px] font-semibold">
      {label}
      <input
        value={value}
        onChange={(event) => onValue(event.target.value)}
        data-testid={testId}
        aria-invalid={error ? true : undefined}
        className={`${inputClass} ${error ? "border-red-500" : ""}`}
      />
    </label>
  );

  const experienceField = (
    index: number,
    fact: FactKey,
    label: string,
    value: string,
    testId: string,
  ) => (
    <div>
      {field(
        label,
        value,
        (next) => setExperience(index, fact, next),
        testId,
        fieldError(index, fact),
      )}
      {errorNote(index, fact)}
    </div>
  );

  const confirmPart = (part: ImportPart, testId: string) =>
    onConfirmPart && (
      <button
        type="button"
        data-testid={testId}
        onClick={() => onConfirmPart(part)}
        className="rounded-lg bg-primary px-3 py-1.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        {t("quick.confirmPart")}
      </button>
    );

  return (
    <div data-testid="import-review" className="mt-4 flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-semibold">{t("quick.reviewTitle")}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {t("quick.reviewBody")}
        </p>
        {onConfirmPart && (
          <p className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <DemoTag />
            {t("quick.partNote")}
          </p>
        )}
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

      {!hideIdentity && (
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
      )}

      {payload.experiences.map((experience, index) => (
        <fieldset
          key={index}
          className="rounded-xl bg-secondary p-3.5"
          data-testid={`import-experience-${index}`}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {experienceField(
              index,
              "jobTitle",
              t("fact.jobTitle"),
              experience.jobTitle ?? "",
              `import-title-${index}`,
            )}
            {experienceField(
              index,
              "employer",
              t("fact.employer"),
              experience.employer ?? "",
              `import-employer-${index}`,
            )}
            {experienceField(
              index,
              "startDate",
              t("fact.startDate"),
              experience.startDate ?? "",
              `import-start-${index}`,
            )}
            {experienceField(
              index,
              "endDate",
              t("fact.endDate"),
              experience.endDate ?? "",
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
              aria-invalid={
                fieldError(index, "responsibilities") ? true : undefined
              }
              className={`${inputClass} ${
                fieldError(index, "responsibilities") ? "border-red-500" : ""
              }`}
            />
          </label>
          {errorNote(index, "responsibilities")}
          <div className="mt-3 flex flex-wrap gap-2 empty:hidden">
            {confirmPart({ experience: index }, `import-confirm-${index}`)}
            {(payload.experiences.length > 1 || onConfirmPart) && (
              <button
                type="button"
                data-testid={`import-remove-${index}`}
                onClick={() =>
                  onChange({
                    ...payload,
                    experiences: payload.experiences.filter(
                      (_, i) => i !== index,
                    ),
                  })
                }
                className="rounded-lg border bg-card px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-accent"
              >
                {t("quick.removeExperience")}
              </button>
            )}
          </div>
        </fieldset>
      ))}

      {(Object.keys(SECTION_KEYS) as ExtraSectionKind[])
        .filter((kind) => payload.sections[kind].length > 0)
        .map((kind) => (
          <div key={kind}>
            <label className="block text-[13px] font-semibold">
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
                      // Kept exactly as typed: trimming here would eat
                      // each space and new line. Confirming cleans up.
                      [kind]: event.target.value.split("\n"),
                    },
                  })
                }
                rows={Math.min(5, Math.max(2, payload.sections[kind].length))}
                data-testid={`import-section-${kind}`}
                className={inputClass}
              />
            </label>
            <div className="mt-2 empty:hidden">
              {confirmPart({ section: kind }, `import-confirm-${kind}`)}
            </div>
          </div>
        ))}
    </div>
  );
}
