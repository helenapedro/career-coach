import type { ExtraSectionKind, FactKey, Language } from "../types";

/**
 * Demo interviews about education, training, languages, and skills.
 * Everything runs in the browser on simple text rules. It shows the
 * flow; it says nothing about how well the real agent would read an
 * answer.
 */

/** Sections whose entries read as title, institution, and dates. */
export const isDatedKind = (kind: ExtraSectionKind): boolean =>
  kind === "education" || kind === "training";

export interface DatedEntry {
  title: string;
  institution: string;
  dates: string;
}

const YEAR = "(?:19|20)\\d{2}";
const DATES = new RegExp(
  `[(\\s,]*(${YEAR}(?:\\s*[-–—]\\s*(?:${YEAR}|presente|present|atual))?)\\)?`,
  "i",
);

/** Splits an answer into the three fields. Missing parts stay empty. */
export function parseDatedEntry(answer: string): DatedEntry {
  const text = answer.trim();
  const dates = text.match(DATES);
  const rest = (dates ? text.replace(dates[0], " ") : text)
    .replace(/\s+/g, " ")
    .replace(/[\s,.]+$/, "")
    .trim();
  const separator = rest.match(/,\s+|\s+at\s+|\s+n[oa]\s+/i);
  const index = separator?.index ?? -1;
  return {
    title: index > 0 ? rest.slice(0, index).trim() : rest,
    institution:
      index > 0 && separator
        ? rest.slice(index + separator[0].length).trim()
        : "",
    dates: dates?.[1] ?? "",
  };
}

/** The line that is saved: only the parts that were filled in. */
export const composeDatedEntry = (entry: DatedEntry): string =>
  [entry.title, entry.institution, entry.dates]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");

/** One entry per line, comma, or semicolon; brackets stay together. */
export function parseEntryList(answer: string): string[] {
  const entries = answer
    .split(/[\n;]|,(?![^(]*\))/)
    .map((entry) => entry.trim().replace(/\.$/, ""))
    .filter(Boolean);
  return entries.filter(
    (entry, index) =>
      entries.findIndex(
        (other) => other.toLowerCase() === entry.toLowerCase(),
      ) === index,
  );
}

const TOPIC_SAMPLES: Record<Language, Record<ExtraSectionKind, string>> = {
  en: {
    education:
      "Diploma in Hospitality Management, Porto Hotel School (2018-2021)",
    training: "Food safety certificate, City Training Centre (2023)",
    languages: "Portuguese (native), English (fluent)",
    skills: "Customer service, Shift planning, Stock control",
  },
  pt: {
    education:
      "Curso de Gestão Hoteleira, Escola de Hotelaria do Porto (2018-2021)",
    training:
      "Certificado de segurança alimentar, Centro de Formação da Cidade (2023)",
    languages: "Português (nativo), Inglês (fluente)",
    skills: "Atendimento ao cliente, Planeamento de turnos, Controlo de stock",
  },
};

export const topicSample = (kind: ExtraSectionKind, language: Language) =>
  TOPIC_SAMPLES[language][kind];

const FACT_SAMPLES: Record<Language, Record<FactKey, string>> = {
  en: {
    employer: "Riverside Hotel",
    jobTitle: "Front desk supervisor",
    startDate: "March 2022",
    endDate: "Present",
    responsibilities:
      "Supervised a front desk team of 6 and handled guest requests. Prepared the weekly shift plan.",
  },
  pt: {
    employer: "Hotel Beira Rio",
    jobTitle: "Supervisora de receção",
    startDate: "Março de 2022",
    endDate: "Presente",
    responsibilities:
      "Supervisionei uma equipa de receção de 6 pessoas e tratei dos pedidos dos hóspedes. Preparei o plano semanal de turnos.",
  },
};

export const factSample = (fact: FactKey, language: Language) =>
  FACT_SAMPLES[language][fact];
