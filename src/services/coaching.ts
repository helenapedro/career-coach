import { responsibilityBullets, type Language } from "../types";

/**
 * Responsibilities coaching for the mock interview: making talent
 * visible. A thin answer such as "Research" is not accepted silently;
 * the coach asks up to two targeted follow-ups (scope, then tools and
 * outcome) and composes positioned bullets only from the user's own
 * words. Metrics are asked for, never invented, and skipping is always
 * allowed.
 *
 * In the real platform this belongs in the career-agent prompt and
 * decision logic, with an eval proving nothing is fabricated. The
 * prototype mirrors the experience with deterministic heuristics.
 */

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const words = (text: string) =>
  fold(text)
    .split(/[^a-z0-9%]+/)
    .filter(Boolean);

/** Signals that an answer already carries scope, tools, or outcome. */
const SIGNAL_WORDS = new Set([
  // Outcome and action verbs, English.
  "led", "built", "delivered", "improved", "reduced", "increased",
  "launched", "designed", "developed", "managed", "created", "automated",
  "mentored", "researched", "analyzed", "analysed", "implemented",
  "migrated", "optimized", "optimised", "shipped", "owned", "drove",
  "supported", "maintained", "trained", "negotiated", "sold", "grew",
  // Scope words, English.
  "team", "users", "customers", "clients", "branches", "engineers",
  "people", "revenue", "cost", "time", "quality", "platform", "system",
  "systems", "product", "products", "project", "projects", "process",
  // Outcome and action verbs, Portuguese.
  "liderei", "liderou", "construi", "construiu", "entreguei", "entregou",
  "melhorei", "melhorou", "reduzi", "reduziu", "aumentei", "aumentou",
  "lancei", "lancou", "desenhei", "desenhou", "desenvolvi", "desenvolveu",
  "geri", "geriu", "criei", "criou", "automatizei", "automatizou",
  "investiguei", "investigou", "analisei", "analisou", "implementei",
  "implementou", "migrei", "migrou", "otimizei", "otimizou", "apoiei",
  "apoiou", "mantive", "manteve", "formei", "formou", "vendi", "vendeu",
  // Scope words, Portuguese.
  "equipa", "utilizadores", "clientes", "filiais", "engenheiros",
  "pessoas", "receita", "custo", "tempo", "qualidade", "plataforma",
  "sistema", "sistemas", "produto", "produtos", "projeto", "projetos",
  "processo",
]);

/**
 * Thin means the answer cannot yet position the candidate: under about
 * eight words, or short with no scope, tool, or outcome signal. A rich
 * answer goes straight to the proposal.
 */
export function isThinResponsibilities(text: string): boolean {
  const list = words(text);
  if (list.length < 8) return true;
  const hasSignal =
    /\d/.test(text) || list.some((word) => SIGNAL_WORDS.has(word));
  return list.length < 14 && !hasSignal;
}

const SKIP_WORDS = new Set([
  "skip", "pass", "saltar", "passar", "pular", "nao sei", "no idea",
]);

/** Typed equivalents of the Skip action. */
export function isSkipAnswer(text: string): boolean {
  return SKIP_WORDS.has(fold(text.trim()).replace(/[.!]+$/, ""));
}

/** Strong verbs a bullet may already start with, both languages. */
const LEADING_VERBS = new Set([
  ...SIGNAL_WORDS,
  "conducted", "partnered", "established", "defined", "used", "worked",
  "helped", "provided", "performed", "handled", "coordinated",
  "conduziu", "colaborou", "estabeleceu", "definiu", "usou", "utilizou",
  "trabalhou", "ajudou", "prestou", "realizou", "tratou", "coordenou",
]);

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** Lowercases the first letter unless it starts a name or acronym. */
const lowerFirst = (text: string) => {
  const first = text.split(/\s+/)[0] ?? "";
  if (/^[A-Z]{2,}$/.test(first) || /^[A-Z][a-z]+$/.test(first)) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
};

/** Cleans one clause: drops a leading "I" or "Eu", keeps the rest. */
function cleanClause(clause: string, language: Language): string {
  let text = clause.trim().replace(/[.!?]+$/, "");
  text = text.replace(/^(i|eu)\s+/i, "");
  const first = fold(text.split(/\s+/)[0] ?? "");
  if (LEADING_VERBS.has(first)) return capitalize(text);
  const verb = language === "pt" ? "Entregou" : "Delivered";
  return `${verb} ${lowerFirst(text)}`;
}

/**
 * Composes 1 to 3 positioned bullets only from the user's own answers.
 * Clauses are rearranged and capitalized, a strong verb is prefixed
 * where safe, and a short original that a follow-up already covers is
 * dropped. Nothing is added that the user did not state. When the
 * user skipped every follow-up, the bullet is their original answer,
 * honestly, with no dressing up.
 */
export function composeBullets(
  answers: string[],
  language: Language,
  positioned: boolean,
): string[] {
  if (!positioned) {
    return responsibilityBullets(answers[0] ?? "").map(capitalize);
  }
  const clauses = answers.flatMap((answer) =>
    responsibilityBullets(answer),
  );
  const kept = clauses.filter((clause, index) => {
    const folded = fold(clause);
    return !clauses.some(
      (other, otherIndex) =>
        otherIndex !== index &&
        fold(other).length > folded.length &&
        fold(other).includes(folded.replace(/s$/, "")),
    );
  });
  const bullets = kept.map((clause) => cleanClause(clause, language));
  return [...new Set(bullets)].slice(0, 3);
}
