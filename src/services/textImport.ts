import {
  emptyExtraSections,
  type ExtraSectionKind,
  type ExtraSections,
  type FactKey,
  type Facts,
} from "../types";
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
 * field errors the review can show inline.
 */
export function importExperienceToApi(
  facts: Facts,
): CareerTextImportExperience {
  return {
    employer: facts.employer?.trim() ?? "",
    job_title: facts.jobTitle?.trim() ?? "",
    start_date: facts.startDate?.trim() ?? "",
    end_date: facts.endDate?.trim() ?? "",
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
  const mapped = emptyExtraSections();
  for (const kind of SECTION_KINDS) {
    mapped[kind] = sections[kind]
      .map((entry) => entry.trim())
      .filter(Boolean);
  }
  return mapped;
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
