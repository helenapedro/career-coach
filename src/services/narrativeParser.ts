import {
  emptyExtraSections,
  emptyFacts,
  type ExtraSections,
  type Facts,
} from "../types";
import { foldAccents } from "./languageDetect";

/**
 * Section-aware parsing for narrative profile summaries, the shape
 * real users actually paste: a name line, then labeled paragraphs
 * such as "Funcao e foco:", "Habilitacoes literarias:", "Formacao
 * profissional:", "Experiencia:", "Linguas:" (or the English
 * equivalents). Labels match with or without accents, case
 * insensitive. Education, training, languages, and skills become
 * their own profile sections instead of being dumped into
 * responsibilities, and the role sentence becomes a tagline plus a
 * short job title, never a giant title with a fragment employer.
 */

type SectionKind = "role" | "education" | "training" | "experience" | "languages" | "skills";

const LABELS: Record<string, SectionKind> = {
  "funcao e foco": "role", funcao: "role", foco: "role",
  "role and focus": "role", role: "role", focus: "role",
  perfil: "role", "perfil profissional": "role", profile: "role",
  resumo: "role", "resumo profissional": "role", summary: "role",
  "professional summary": "role", objetivo: "role",
  "habilitacoes literarias": "education", habilitacoes: "education",
  educacao: "education", "formacao academica": "education",
  formacao: "education", education: "education",
  "academic background": "education", escolaridade: "education",
  "formacao profissional": "training",
  "formacao complementar": "training", "formacao continua": "training",
  "professional training": "training", training: "training",
  certificacoes: "training", certifications: "training",
  experiencia: "experience", "experiencia profissional": "experience",
  "percurso profissional": "experience", experience: "experience",
  "work experience": "experience", "professional experience": "experience",
  linguas: "languages", idiomas: "languages", languages: "languages",
  competencias: "skills", "competencias tecnicas": "skills",
  habilidades: "skills", skills: "skills", "technical skills": "skills",
};

const NAME_PARTICLES = new Set(["de", "da", "do", "das", "dos", "e", "van", "von"]);
const TITLE_WORDS = [
  "engineer", "engenheir", "developer", "manager", "tecnico", "tecnica",
  "analyst", "designer", "consultant", "specialist", "especialista",
];

function isNameLike(value: string): boolean {
  const words = value.trim().split(/\s+/);
  if (words.length < 2 || words.length > 5) return false;
  if (/\d/.test(value)) return false;
  const folded = foldAccents(value);
  if (TITLE_WORDS.some((word) => folded.includes(word))) return false;
  return words.every(
    (word) =>
      NAME_PARTICLES.has(foldAccents(word)) ||
      /^[A-ZÀ-Þ][A-Za-zÀ-ÿ'-]*$/.test(word),
  );
}

/**
 * Extracts the candidate name from the first line, either a short
 * capitalized line on its own or "Name, description..." where the
 * part before the first comma reads as a name.
 */
export function extractName(firstLine: string): {
  name: string | null;
  remainder: string;
} {
  const line = firstLine.trim();
  const comma = line.indexOf(",");
  if (comma > 0) {
    const head = line.slice(0, comma).trim();
    if (isNameLike(head)) {
      return { name: head, remainder: line.slice(comma + 1).trim() };
    }
  }
  if (isNameLike(line)) return { name: line, remainder: "" };
  return { name: null, remainder: line };
}

const splitSentences = (text: string): string[] =>
  text
    .split(/;|(?<=[.!?])\s+/)
    .map((part) => part.trim().replace(/[.!?]+$/, ""))
    .filter((part) => part.length > 0);

const capitalize = (text: string): string =>
  text.length > 0 ? text[0].toUpperCase() + text.slice(1) : text;

/** Short job title from a long role sentence, plus whether it was cut. */
function shortTitle(roleSentence: string): { title: string; shortened: boolean } {
  let title = roleSentence.trim().replace(/[.!?]+$/, "");
  const cut = title.search(
    /\s+(focada|focado|focused|residente|based|com experiência|com experiencia|with experience)\b/i,
  );
  if (cut > 0) title = title.slice(0, cut).trim();
  const comma = title.indexOf(",");
  if (comma > 0) title = title.slice(0, comma).trim();
  const words = title.split(/\s+/);
  if (words.length > 8) title = words.slice(0, 8).join(" ");
  return {
    title: capitalize(title),
    shortened: foldAccents(title) !== foldAccents(roleSentence.replace(/[.!?]+$/, "")),
  };
}

function splitLanguages(text: string): string[] {
  const cleaned = text.trim().replace(/[.!?]+$/, "");
  const parts = cleaned
    .split(/;\s*|,\s*(?=[A-ZÀ-Þa-zà-ÿ]+\s*\()|\s+e\s+(?=[a-zà-ÿ]+\s*\()|\s+and\s+(?=[A-Za-z]+\s*\()/)
    .map((part) => capitalize(part.trim()))
    .filter((part) => part.length > 0);
  return parts.length > 0 ? parts : splitSentences(text);
}

export interface NarrativeResult {
  name: string | null;
  tagline: string | null;
  experiences: Facts[];
  sections: ExtraSections;
  titleShortened: boolean;
  /** Unlabeled text before the first section, without the name. */
  leftover: string;
}

/**
 * Parses a labeled narrative profile, or returns null when the text
 * does not carry labeled sections (the structured parser then runs).
 */
export function parseNarrative(text: string): NarrativeResult | null {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) return null;

  const { name, remainder } = extractName(lines[0]);
  const buckets = new Map<SectionKind, string[]>();
  const leftover = remainder ? [remainder] : [];
  let current: SectionKind | null = null;

  for (const line of lines.slice(1)) {
    const match = line.match(/^([^:]{2,40}):\s*(.*)$/);
    const kind = match ? LABELS[foldAccents(match[1].trim())] : undefined;
    if (kind) {
      current = kind;
      const bucket = buckets.get(kind) ?? [];
      if (match && match[2].trim()) bucket.push(match[2].trim());
      buckets.set(kind, bucket);
    } else if (current) {
      buckets.get(current)?.push(line);
    } else {
      leftover.push(line);
    }
  }

  const kinds = [...buckets.keys()];
  if (kinds.length < 2 && !buckets.has("role")) return null;

  const sectionText = (kind: SectionKind) =>
    (buckets.get(kind) ?? []).join(" ").trim();
  const role = sectionText("role");
  const experienceText = sectionText("experience");

  const sections = emptyExtraSections();
  if (sectionText("education")) {
    sections.education = splitSentences(sectionText("education"));
  }
  if (sectionText("training")) {
    sections.training = splitSentences(sectionText("training"));
  }
  if (sectionText("languages")) {
    sections.languages = splitLanguages(sectionText("languages"));
  }
  if (sectionText("skills")) {
    sections.skills = sectionText("skills")
      .split(/[,;]/)
      .map((part) => capitalize(part.trim().replace(/[.!?]+$/, "")))
      .filter((part) => part.length > 0);
  }

  const experiences: Facts[] = [];
  let titleShortened = false;
  let tagline: string | null = null;
  if (role || experienceText) {
    const source = role || remainder;
    const derived = source
      ? shortTitle(source)
      : { title: "", shortened: false };
    titleShortened = derived.shortened;
    tagline = role ? role.replace(/[.!?]+$/, "") : derived.title || null;
    const bullets = experienceText ? splitSentences(experienceText) : [];
    experiences.push({
      ...emptyFacts(),
      jobTitle: derived.title || null,
      employer: null,
      responsibilities: bullets.length > 0 ? bullets.join("\n") : null,
    });
  }

  return {
    name,
    tagline,
    experiences,
    sections,
    titleShortened,
    leftover: leftover.join("\n"),
  };
}
