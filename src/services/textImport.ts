import {
  cleanSections,
  emptyExtraSections,
  type ExtraSectionKind,
  type ExtraSections,
  type FactKey,
  type Facts,
  type Language,
} from "../types";
import { parseDateAnswer } from "./dateValidation";
import type {
  CareerTextImportExperience,
  CareerTextImportSections,
} from "./apiTypes";

/**
 * Mapping for the Real mode Quick Build text import: backend
 * snake_case experience fields to the client Facts shape, the four
 * profile sections as entry lines, and confirmation field errors
 * (keyed experiences[0].start_date and similar) back to the review
 * input they belong to.
 */

const TO_API: Record<FactKey, keyof CareerTextImportExperience> = {
  employer: "employer",
  jobTitle: "job_title",
  startDate: "start_date",
  endDate: "end_date",
  responsibilities: "responsibilities",
};

const FROM_API: Record<string, FactKey> = Object.fromEntries(
  Object.entries(TO_API).map(([key, value]) => [value, key as FactKey]),
);

export function factsFromImport(
  experience: CareerTextImportExperience,
): Facts {
  return {
    employer: experience.employer,
    jobTitle: experience.job_title,
    startDate: experience.start_date,
    endDate: experience.end_date,
    responsibilities: experience.responsibilities,
  };
}

/**
 * Confirmation payload: all five fields are required by the backend,
 * so missing values are sent as empty strings and come back as
 * field errors the review can show inline. Dates retyped in the
 * review get the same month-and-year style as profile edits; one
 * that cannot be read goes as typed, for the server to judge.
 */
export function importExperienceToApi(
  facts: Facts,
  language: Language,
): CareerTextImportExperience {
  const date = (value: string | null, allowPresent: boolean) => {
    const text = value?.trim() ?? "";
    return parseDateAnswer(text, allowPresent, language)?.normalized ?? text;
  };
  return {
    employer: facts.employer?.trim() ?? "",
    job_title: facts.jobTitle?.trim() ?? "",
    start_date: date(facts.startDate, false),
    end_date: date(facts.endDate, true),
    responsibilities: facts.responsibilities?.trim() ?? "",
  };
}

const SECTION_KINDS: ExtraSectionKind[] = [
  "education",
  "training",
  "languages",
  "skills",
];

/** Backend sections to the client shape; absent kinds read as empty. */
export function sectionsFromImport(
  sections: CareerTextImportSections | undefined,
): ExtraSections {
  const mapped = emptyExtraSections();
  for (const kind of SECTION_KINDS) {
    mapped[kind] = [...(sections?.[kind] ?? [])];
  }
  return mapped;
}

/** Edited sections for confirmation, trimmed, blanks dropped. */
export function sectionsToApi(
  sections: ExtraSections,
): CareerTextImportSections {
  return cleanSections(sections);
}

/** Field errors the review can place: "index:factKey" to message. */
export type ImportFieldErrors = Record<string, string>;

export function importFieldErrors(
  fieldErrors: Record<string, string> | undefined,
): { placed: ImportFieldErrors; general: string[] } {
  const placed: ImportFieldErrors = {};
  const general: string[] = [];
  for (const [key, message] of Object.entries(fieldErrors ?? {})) {
    const match = /^experiences\[(\d+)\]\.(\w+)$/.exec(key);
    const fact = match ? FROM_API[match[2]] : undefined;
    if (match && fact) placed[`${match[1]}:${fact}`] = message;
    else general.push(message);
  }
  return { placed, general };
}
