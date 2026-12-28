import {
  responsibilityBullets,
  type ConfirmedExperience,
  type Language,
} from "../types";
import { isThinResponsibilities } from "./coaching";
import { isLongTitle, looksLikeFragment } from "./confidence";
import { parseDateAnswer } from "./dateValidation";

/**
 * Gap detection for the Hybrid philosophy: Quick Build shows a draft
 * first, and Guided Build is offered only where an important gap is
 * identified. The bar is deliberately high, only gaps that change the
 * result: a missing job title or employer, missing or unreadable
 * dates, responsibilities too thin to position the candidate, or a
 * title or employer that looks like a sentence fragment from a
 * narrative import (low extraction confidence).
 * Gaps are shown as gaps in the draft, never filled with invented
 * content, and each one becomes at most one offer the user can accept
 * or dismiss without being nagged.
 *
 * In the real platform this decision logic belongs to the Java
 * backend, with the model proposing and the backend deciding which
 * gaps are worth an offer.
 */

export type GapKind =
  | "missingTitle"
  | "missingEmployer"
  | "missingDates"
  | "thinResponsibilities"
  | "checkTitle"
  | "checkEmployer";

export interface Gap {
  /** Stable id, experience plus kind, for dismissal and metrics. */
  id: string;
  experienceId: number;
  kind: GapKind;
  /** Snapshot label, for example "Senior Engineer, Northstar Bank". */
  label: string;
  /** Estimated questions to close the gap. */
  effort: 1 | 2;
}

const labelOf = (experience: ConfirmedExperience): string =>
  [experience.jobTitle, experience.employer].filter(Boolean).join(", ");

/**
 * Thin at the experience level: the whole answer is thin by the v4
 * coaching heuristic, or any single bullet is a fragment such as
 * "Research" sitting next to stronger bullets.
 */
export function hasThinResponsibilities(
  experience: ConfirmedExperience,
): boolean {
  const value = experience.responsibilities?.trim();
  if (!value) return true;
  if (isThinResponsibilities(value)) return true;
  return responsibilityBullets(value).some(
    (bullet) => bullet.split(/\s+/).filter(Boolean).length < 4,
  );
}

function hasReadableDates(
  experience: ConfirmedExperience,
  language: Language,
): boolean {
  if (!experience.startDate || !experience.endDate) return false;
  return (
    parseDateAnswer(experience.startDate, false, language) !== null &&
    parseDateAnswer(experience.endDate, true, language) !== null
  );
}

/** Detects important gaps across the confirmed profile, in order. */
export function detectGaps(
  experiences: ConfirmedExperience[],
  language: Language,
): Gap[] {
  const gaps: Gap[] = [];
  for (const experience of experiences) {
    const label = labelOf(experience);
    const add = (kind: GapKind, effort: 1 | 2) =>
      gaps.push({
        id: `${experience.id}:${kind}`,
        experienceId: experience.id,
        kind,
        label,
        effort,
      });
    if (!experience.jobTitle?.trim()) add("missingTitle", 1);
    else if (isLongTitle(experience.jobTitle)) add("checkTitle", 1);
    if (!experience.employer?.trim()) add("missingEmployer", 1);
    else if (looksLikeFragment(experience.employer)) {
      add("checkEmployer", 1);
    }
    if (!hasReadableDates(experience, language)) add("missingDates", 2);
    if (hasThinResponsibilities(experience)) {
      add("thinResponsibilities", 2);
    }
  }
  return gaps;
}

/** Gaps for one experience, for markers inside the preview sheet. */
export function gapsForExperience(
  gaps: Gap[],
  experienceId: number,
): GapKind[] {
  return gaps
    .filter((gap) => gap.experienceId === experienceId)
    .map((gap) => gap.kind);
}
