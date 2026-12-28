import type { ConfirmedExperience, Language } from "../types";
import { parseDateAnswer } from "./dateValidation";

/**
 * Professional Summary composition for the mock resume. The summary is
 * built only from confirmed experiences: the most recent job title,
 * the total span when dates parse, and the number of roles and
 * employers. Keyword theme claims were removed in v6 after a false
 * "team leadership" claim was matched from maintenance management
 * wording: a summary must never claim what the facts do not
 * support. Skills, tools, metrics, and years are never invented;
 * when dates do not parse, the years claim is omitted. The caller
 * passes the content language so the summary follows the content,
 * not the interface.
 *
 * In the real platform this belongs to the backend generation, with
 * the user confirming the wording like every other fact.
 */

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();


function mostRecent(
  experiences: ConfirmedExperience[],
  language: Language,
): ConfirmedExperience {
  const endKey = (experience: ConfirmedExperience) =>
    experience.endDate
      ? (parseDateAnswer(experience.endDate, true, language)?.sortKey ?? 0)
      : 0;
  return [...experiences].sort((a, b) => endKey(b) - endKey(a))[0];
}

/** Whole years across the confirmed span, or null when unparseable. */
function spanYears(
  experiences: ConfirmedExperience[],
  language: Language,
): number | null {
  const starts = experiences
    .map((e) => (e.startDate ? parseDateAnswer(e.startDate, false, language) : null))
    .filter((parsed) => parsed !== null);
  const ends = experiences
    .map((e) => (e.endDate ? parseDateAnswer(e.endDate, true, language) : null))
    .filter((parsed) => parsed !== null);
  if (starts.length === 0 || ends.length === 0) return null;
  const now = new Date();
  const nowKey = now.getFullYear() * 12 + now.getMonth() + 1;
  const earliest = Math.min(...starts.map((parsed) => parsed.sortKey));
  const latest = Math.min(
    Math.max(...ends.map((parsed) => parsed.sortKey)),
    nowKey,
  );
  const years = Math.floor((latest - earliest) / 12);
  return years >= 1 ? years : null;
}



/** Composes the summary, or an empty string with no experiences. */
export function composeSummary(
  experiences: ConfirmedExperience[],
  language: Language,
): string {
  if (experiences.length === 0) return "";
  const title = mostRecent(experiences, language).jobTitle;
  const years = spanYears(experiences, language);
  const roles = experiences.length;
  const employers = new Set(
    experiences.map((experience) => fold(experience.employer ?? "")),
  ).size;

  const sentences: string[] = [];
  if (language === "pt") {
    const yearsPart = years
      ? ` com ${years} ${years === 1 ? "ano" : "anos"} de experiência`
      : "";
    const rolesPart =
      roles > 1
        ? ` em ${roles} cargos${employers > 1 ? ` em ${employers} organizações` : ""}`
        : "";
    sentences.push(
      title
        ? `${title}${yearsPart}${rolesPart}.`
        : `Experiência profissional${yearsPart}${rolesPart}.`,
    );
  } else {
    const yearsPart = years
      ? ` with ${years} ${years === 1 ? "year" : "years"} of experience`
      : "";
    const rolesPart =
      roles > 1
        ? ` across ${roles} roles${employers > 1 ? ` at ${employers} employers` : ""}`
        : "";
    sentences.push(
      title
        ? `${title}${yearsPart}${rolesPart}.`
        : `Professional experience${yearsPart}${rolesPart}.`,
    );
  }
  return sentences.join(" ");
}
