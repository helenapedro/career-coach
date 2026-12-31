import {
  emptyExtraSections,
  emptyFacts,
  type ExtraSectionKind,
  type Facts,
  type ImportPayload,
  type Language,
} from "../types";
import { parseDateAnswer } from "./dateValidation";
import { detectContentLanguage, foldAccents } from "./languageDetect";
import { extractName, parseNarrative } from "./narrativeParser";

/**
 * Quick Build mock extraction: heuristic parsers that pull a profile
 * out of pasted text. Don't interrogate, understand: the user pastes
 * what they already have, the system proposes a draft, and they
 * review and confirm once for the whole import.
 *
 * Two shapes are understood. Narrative profiles with labeled
 * sections ("Funcao e foco:", "Habilitacoes literarias:", "Linguas:",
 * and the English equivalents) go through the section-aware parser
 * in narrativeParser.ts. Structured resumes use "Job Title,
 * Employer" headers (also "Title at Employer" and "Title |
 * Employer"), date-range lines such as "March 2022 - Present",
 * "03/2022 - 02/2025", or "2020 - 2022", and bullet lines starting
 * with -, bullet, or *. Education, training, languages, and skills
 * headings collect into their own profile sections in both shapes.
 *
 * The candidate name is extracted from the first line when it reads
 * as a name; a fictional placeholder is never shown over imported
 * content. Dates that parse are normalized; dates that do not are
 * kept as written and flagged as gaps, never silently fixed or
 * invented. Content language is detected so the summary can follow
 * the content and the interface can offer to switch.
 *
 * In the real platform, resume import and extraction are model-based
 * in the backend; these parsers only mirror the experience locally
 * and their limits are exactly why the import review exists.
 */

const BULLET = /^[-•*·]\s+/;
const DATE_PART =
  "(?:[A-Za-zÀ-ÿ]+\\.?\\s+(?:de\\s+)?\\d{4}|\\d{1,2}[/-]\\d{4}|\\d{4}-\\d{1,2}|\\d{4}|present|presente|current|atual)";
const DATE_RANGE = new RegExp(
  `^\\(?(${DATE_PART})\\s*[-\\u2013\\u2014]\\s*(${DATE_PART})\\)?$`,
  "i",
);
const INLINE_DATES = new RegExp(
  `\\(?(${DATE_PART})\\s*[-\\u2013\\u2014]\\s*(${DATE_PART})\\)?\\s*$`,
  "i",
);

const SECTION_HEADINGS: Record<
  string,
  ExtraSectionKind | "experience" | "ignore"
> = {
  "professional experience": "experience",
  "work experience": "experience",
  experience: "experience",
  employment: "experience",
  "employment history": "experience",
  "experiencia profissional": "experience",
  "percurso profissional": "experience",
  experiencia: "experience",
  education: "education",
  educacao: "education",
  formacao: "education",
  "formacao academica": "education",
  "habilitacoes literarias": "education",
  training: "training",
  "professional training": "training",
  "formacao profissional": "training",
  certificacoes: "training",
  certifications: "training",
  languages: "languages",
  linguas: "languages",
  idiomas: "languages",
  skills: "skills",
  competencias: "skills",
  habilidades: "skills",
  summary: "ignore",
  "professional summary": "ignore",
  resumo: "ignore",
  "resumo profissional": "ignore",
};

interface ParsedRange {
  startDate: string;
  endDate: string;
}

function parseRange(
  startRaw: string,
  endRaw: string,
  language: Language,
): ParsedRange {
  const start = parseDateAnswer(startRaw, false, language);
  const end = parseDateAnswer(endRaw, true, language);
  return {
    startDate: start?.normalized ?? startRaw.trim(),
    endDate: end?.normalized ?? endRaw.trim(),
  };
}

/** Splits a header line into job title and employer, when it has both. */
function splitHeader(
  line: string,
): { title: string; employer: string } | null {
  const separators = [", ", " | ", " at ", " na ", " no ", " em "];
  for (const separator of separators) {
    const index = line.indexOf(separator);
    if (index > 0) {
      const title = line.slice(0, index).trim();
      const employer = line.slice(index + separator.length).trim();
      if (title && employer && title.length <= 80 && employer.length <= 80) {
        return { title, employer };
      }
    }
  }
  return null;
}

interface StructuredResult {
  name: string | null;
  tagline: string | null;
  experiences: Facts[];
  sections: ImportPayload["sections"];
  leftover: string;
}

/** Structured-resume parsing: headers, date lines, bullets, sections. */
function parseStructured(text: string, language: Language): StructuredResult {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const experiences: Facts[] = [];
  const sections = emptyExtraSections();
  let current: Facts | null = null;
  let bullets: string[] = [];
  let section: ExtraSectionKind | "experience" | "ignore" | null = null;

  const { name, remainder } = extractName(lines[0] ?? "");
  const leftover: string[] = [];
  let tagline: string | null = null;

  const flushBullets = () => {
    if (current && bullets.length > 0) {
      current.responsibilities = bullets.join("\n");
    }
    bullets = [];
  };

  lines.forEach((line, index) => {
    const heading = SECTION_HEADINGS[foldAccents(line.replace(/:$/, ""))];
    if (heading) {
      flushBullets();
      section = heading;
      if (heading !== "experience") current = null;
      return;
    }

    if (section && section !== "experience" && section !== "ignore") {
      sections[section].push(line.replace(BULLET, "").trim());
      return;
    }
    const unplaced = index === 0 ? remainder : line;
    if (unplaced) leftover.push(unplaced);
    if (section === "ignore") return;

    const range = line.match(DATE_RANGE);
    if (range && current) {
      const parsed = parseRange(range[1], range[2], language);
      current.startDate = parsed.startDate;
      current.endDate = parsed.endDate;
      return;
    }

    if (BULLET.test(line)) {
      if (current) bullets.push(line.replace(BULLET, "").trim());
      return;
    }

    let headerLine = line;
    let inlineRange: ParsedRange | null = null;
    const inline = line.match(INLINE_DATES);
    if (inline && inline.index !== undefined && inline.index > 0) {
      headerLine = line.slice(0, inline.index).replace(/[,|(]\s*$/, "").trim();
      inlineRange = parseRange(inline[1], inline[2], language);
    }
    const header = splitHeader(headerLine);
    if (header && index > 0) {
      flushBullets();
      section = "experience";
      current = {
        ...emptyFacts(),
        jobTitle: header.title,
        employer: header.employer,
        startDate: inlineRange?.startDate ?? null,
        endDate: inlineRange?.endDate ?? null,
      };
      experiences.push(current);
      return;
    }

    // Lines before the first experience: the name line is identity,
    // a short second line is the tagline. Plain lines inside an
    // experience are responsibility sentences.
    if (!current && index === 1 && name && line.length <= 70) {
      tagline = line;
    } else if (current && line.length > 25) {
      bullets.push(line);
    }
  });
  flushBullets();

  return {
    name,
    tagline,
    experiences: experiences.filter(
      (experience) => experience.jobTitle || experience.employer,
    ),
    sections,
    leftover: leftover.join("\n"),
  };
}

/**
 * Parses pasted text into a full import payload: identity,
 * experiences, extra sections, and content language. Fields the
 * text does not provide stay null or empty and become visible gaps
 * with Guided Build offers; nothing is invented to fill them.
 */
export function parseImport(
  text: string,
  uiLanguage: Language,
): ImportPayload {
  const contentLanguage = detectContentLanguage(text);
  const language = contentLanguage ?? uiLanguage;

  const narrative = parseNarrative(text);
  if (narrative) {
    return { ...narrative, contentLanguage };
  }
  const structured = parseStructured(text, language);
  return { ...structured, contentLanguage, titleShortened: false };
}

/** Experiences only, kept for callers that do not need the payload. */
export function parseResumeText(text: string, language: Language): Facts[] {
  return parseImport(text, language).experiences;
}

/**
 * Realistic sample resume for testing Quick Build without typing. It
 * deliberately contains two important gaps: one thin bullet
 * ("Research") and one role with year-only dates, so the Guided Build
 * offers have something honest to point at.
 */
export function sampleResume(language: Language): string {
  if (language === "pt") {
    return [
      "Alex Morgan",
      "Engenheira de Software Sénior",
      "",
      "Experiência Profissional",
      "",
      "Engenheira de Software Sénior, Northstar Bank",
      "Março de 2022 - Presente",
      "- Investigação",
      "- Construiu ferramentas de relatórios usadas por 100 filiais",
      "",
      "Engenheira de Software, Harbor Health",
      "2020 - 2022",
      "- Construiu serviços de marcação de consultas para clínicas",
      "- Automatizou verificações de elegibilidade de seguros",
    ].join("\n");
  }
  return [
    "Alex Morgan",
    "Senior Software Engineer",
    "",
    "Professional Experience",
    "",
    "Senior Software Engineer, Northstar Bank",
    "March 2022 - Present",
    "- Research",
    "- Built reporting tools used by 100 branches",
    "",
    "Software Engineer, Harbor Health",
    "2020 - 2022",
    "- Built patient scheduling services for clinics",
    "- Automated insurance eligibility checks",
  ].join("\n");
}

/** A first-time job seeker: sections only, no work experience. */
export function firstJobSample(language: Language): string {
  if (language === "pt") {
    return [
      "Sofia Mendes",
      "Assistente de cuidados infantis",
      "",
      "Formação académica",
      "- Curso profissional de Apoio à Infância, Escola Secundária de Braga, 2023-2026",
      "",
      "Formação profissional",
      "- Primeiros socorros pediátricos, Cruz Vermelha, 2025",
      "",
      "Línguas",
      "- Português (nativo)",
      "- Inglês (intermédio)",
      "",
      "Competências",
      "- Planeamento de atividades",
      "- Trabalho em equipa",
    ].join("\n");
  }
  return [
    "Sofia Mendes",
    "Childcare assistant",
    "",
    "Education",
    "- Childcare diploma, Braga Secondary School, 2023-2026",
    "",
    "Training",
    "- Paediatric first aid, Red Cross, 2025",
    "",
    "Languages",
    "- Portuguese (native)",
    "- English (intermediate)",
    "",
    "Skills",
    "- Activity planning",
    "- Teamwork",
  ].join("\n");
}
