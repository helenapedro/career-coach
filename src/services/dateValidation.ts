import type { FactKey, Facts, Language } from "../types";

/**
 * Deterministic date validation for the mock interview.
 *
 * In the real platform this rule belongs to the Java backend, which owns
 * final validation of every fact before it is saved. The prototype mirrors
 * it on the client so the experience can be tested: a date the coach
 * cannot interpret is never recorded silently, the coach asks again, and
 * after a second failed attempt the user can keep the value as written.
 */

export type DateValidation =
  | { ok: true; normalized: string }
  | { ok: false; reason: "format" | "order" };

const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_PT = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

/** Lowercase, accent-free lookup for month names and abbreviations. */
const MONTH_LOOKUP: Record<string, { month: number; lang: Language }> = {};
const ABBREV: Record<Language, string[]> = {
  en: ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec"],
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};
const fold = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
MONTHS_EN.forEach((name, i) => {
  MONTH_LOOKUP[fold(name)] = { month: i + 1, lang: "en" };
});
MONTHS_PT.forEach((name, i) => {
  MONTH_LOOKUP[fold(name)] = { month: i + 1, lang: "pt" };
});
ABBREV.en.forEach((name, i) => {
  MONTH_LOOKUP[name] = { month: i === 8 ? 9 : i > 8 ? i : i + 1, lang: "en" };
});
ABBREV.pt.forEach((name, i) => {
  if (!MONTH_LOOKUP[name]) MONTH_LOOKUP[name] = { month: i + 1, lang: "pt" };
});

const PRESENT_WORDS: Record<string, Language> = {
  present: "en",
  current: "en",
  currently: "en",
  presente: "pt",
  atual: "pt",
  atualmente: "pt",
};

interface ParsedDate {
  /** year * 12 + month, for ordering. Present sorts last. */
  sortKey: number;
  normalized: string;
}

function saneYear(year: number): boolean {
  return year >= 1950 && year <= new Date().getFullYear() + 1;
}

function formatMonthYear(month: number, year: number, lang: Language): string {
  return lang === "pt"
    ? `${MONTHS_PT[month - 1]} de ${year}`
    : `${MONTHS_EN[month - 1]} ${year}`;
}

/**
 * Parses a typed date answer. Accepts month name plus year in English or
 * Portuguese, MM/YYYY, and YYYY-MM. Present words only when allowed.
 * Anything else, including stray characters, is rejected so the coach
 * can ask again instead of saving a typo.
 */
export function parseDateAnswer(
  raw: string,
  allowPresent: boolean,
  fallbackLang: Language,
): ParsedDate | null {
  const text = raw.trim().replace(/\s+/g, " ");
  const folded = fold(text);

  if (allowPresent && PRESENT_WORDS[folded]) {
    const lang = PRESENT_WORDS[folded];
    return {
      sortKey: Number.POSITIVE_INFINITY,
      normalized: lang === "pt" ? "Presente" : "Present",
    };
  }

  const numeric = text.match(/^(\d{1,2})[/-](\d{4})$/) ??
    text.match(/^(\d{4})-(\d{1,2})$/);
  if (numeric) {
    const first = Number(numeric[1]);
    const second = Number(numeric[2]);
    const [month, year] = first > 12 ? [second, first] : [first, second];
    if (month < 1 || month > 12 || !saneYear(year)) return null;
    return {
      sortKey: year * 12 + month,
      normalized: formatMonthYear(month, year, fallbackLang),
    };
  }

  const named = folded.match(/^([a-z]+)\.?(?:\s+de)?\s*,?\s+(\d{4})$/);
  if (named) {
    const found = MONTH_LOOKUP[named[1]];
    const year = Number(named[2]);
    if (!found || !saneYear(year)) return null;
    return {
      sortKey: year * 12 + found.month,
      normalized: formatMonthYear(found.month, year, found.lang),
    };
  }

  return null;
}

/**
 * Validates a start or end date answer against the facts collected so
 * far, including that the end does not come before the start.
 */
export function validateDateAnswer(
  fact: FactKey,
  raw: string,
  facts: Facts,
  fallbackLang: Language,
): DateValidation {
  const parsed = parseDateAnswer(raw, fact === "endDate", fallbackLang);
  if (!parsed) return { ok: false, reason: "format" };

  const otherKey = fact === "endDate" ? "startDate" : "endDate";
  const otherRaw = facts[otherKey];
  if (otherRaw) {
    const other = parseDateAnswer(otherRaw, otherKey === "endDate", fallbackLang);
    if (other) {
      const outOfOrder =
        fact === "endDate"
          ? parsed.sortKey < other.sortKey
          : parsed.sortKey > other.sortKey;
      if (outOfOrder) return { ok: false, reason: "order" };
    }
  }
  return { ok: true, normalized: parsed.normalized };
}
