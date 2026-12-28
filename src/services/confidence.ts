import type { Facts } from "../types";
import { foldAccents } from "./languageDetect";

/**
 * Low-confidence heuristics for Quick Build extraction. Narrative text
 * can fool a heuristic parser into sentence fragments posing as job
 * titles or employers. These checks smell that out so the import
 * review can invite a correction before anything is confirmed.
 * Warnings never block; the user stays in control.
 */

const wordCount = (value: string): number =>
  value.split(/\s+/).filter(Boolean).length;

/** A job title longer than about eight words is probably a sentence. */
export function isLongTitle(title: string | null): boolean {
  return title !== null && wordCount(title) > 8;
}

const FRAGMENT_VERBS = [
  " focada", " focado", " focused", " residente", " based",
  " responsavel", " responsible", " incluindo", " including",
];

/**
 * An employer that looks like a sentence fragment: lowercase start,
 * very long, contains commas, or carries descriptive verbs. Real
 * organization names are short and capitalized.
 */
export function looksLikeFragment(employer: string | null): boolean {
  if (!employer) return false;
  // Legal suffixes after a comma are part of the name, not a fragment.
  const value = employer
    .trim()
    .replace(/,\s*(lda|inc|llc|ltd|s\.?a\.?|gmbh|bv)\.?$/i, "");
  if (!value) return false;
  if (/^[a-zà-ÿ]/.test(value)) return true;
  if (wordCount(value) > 6) return true;
  if (value.includes(",")) return true;
  const folded = ` ${foldAccents(value)}`;
  return FRAGMENT_VERBS.some((verb) => folded.includes(verb));
}

export type ImportWarningKind =
  | "missingName"
  | "longTitle"
  | "fragmentEmployer"
  | "missingEmployer"
  | "missingTitle"
  | "missingDates"
  | "missingResponsibilities";

export interface ImportWarning {
  kind: ImportWarningKind;
  /** Experience index the warning belongs to, when it has one. */
  experienceIndex: number | null;
}

/** Collects review warnings for one parsed import. */
export function importWarnings(
  name: string | null,
  experiences: Facts[],
  titleShortened: boolean,
): ImportWarning[] {
  const warnings: ImportWarning[] = [];
  if (!name?.trim()) warnings.push({ kind: "missingName", experienceIndex: null });
  experiences.forEach((experience, index) => {
    if (isLongTitle(experience.jobTitle) || (titleShortened && index === 0)) {
      warnings.push({ kind: "longTitle", experienceIndex: index });
    }
    if (looksLikeFragment(experience.employer)) {
      warnings.push({ kind: "fragmentEmployer", experienceIndex: index });
    } else if (!experience.employer?.trim()) {
      warnings.push({ kind: "missingEmployer", experienceIndex: index });
    }
    if (!experience.jobTitle?.trim()) {
      warnings.push({ kind: "missingTitle", experienceIndex: index });
    }
    if (!experience.startDate || !experience.endDate) {
      warnings.push({ kind: "missingDates", experienceIndex: index });
    }
    if (!experience.responsibilities?.trim()) {
      warnings.push({
        kind: "missingResponsibilities",
        experienceIndex: index,
      });
    }
  });
  return warnings;
}
