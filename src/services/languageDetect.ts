import type { Language } from "../types";

/**
 * Content language detection for pasted text: a small stopword and
 * section-label heuristic, Portuguese versus English. It only drives
 * the switch offer banner and the summary language; it never changes
 * the interface by itself.
 */

export const foldAccents = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const PT_SIGNALS = [
  " de ", " em ", " com ", " para ", " uma ", " os ", " as ", " do ",
  " da ", " dos ", " das ", " experiencia", " formacao", " linguas",
  " habilitacoes", " funcao", " gestao", " manutencao", " operacao",
  " equipamentos", " sistemas", " portugues", " ingles", " tecnico",
  " tecnica", " profissional", " trabalho", " empresa",
];

const EN_SIGNALS = [
  " the ", " and ", " with ", " for ", " experience", " education",
  " languages", " skills", " professional", " management", " systems",
  " engineer", " software", " built", " team", " work",
];

/** Returns the detected language, or null when the text is too thin. */
export function detectContentLanguage(text: string): Language | null {
  const folded = ` ${foldAccents(text)} `;
  if (folded.trim().length < 40) return null;
  const score = (signals: string[]) =>
    signals.reduce(
      (total, signal) => total + (folded.split(signal).length - 1),
      0,
    );
  const pt = score(PT_SIGNALS);
  const en = score(EN_SIGNALS);
  if (pt === en) return null;
  return pt > en ? "pt" : "en";
}
