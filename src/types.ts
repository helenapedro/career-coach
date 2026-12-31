export type Language = "en" | "pt";

export type View = "profile" | "interviews" | "resumes";

/**
 * Build depth, chosen by the user: Quick Build starts from what they
 * already have and shows a draft first; Guided Build is the full
 * coach interview. Hybrid: Quick first, Guided offered at gaps.
 */
export type Depth = "quick" | "guided";

/**
 * Demo runs the mock locally with no login. Real talks to the
 * production Resume Feedback Platform API and requires sign-in.
 * The current mode is always visible in the top bar.
 */
export type Mode = "demo" | "real";

export type FactKey =
  | "employer"
  | "jobTitle"
  | "startDate"
  | "endDate"
  | "responsibilities";

export type Facts = Record<FactKey, string | null>;

/**
 * One confirmed work experience: all five facts, reviewed by the user,
 * with when it was confirmed. The profile is structured evidence like
 * this; a resume is a document view generated from it.
 */
export interface ConfirmedExperience extends Facts {
  id: number;
  confirmedAt: number;
  /** How the facts entered the profile: coach interview or Quick Build import. */
  source: "interview" | "import";
  /** Real mode only: the backend proposal this experience came from. */
  originProposalId?: string;
}

export const FACT_ORDER: FactKey[] = [
  "employer",
  "jobTitle",
  "startDate",
  "endDate",
  "responsibilities",
];

export const emptyFacts = (): Facts => ({
  employer: null,
  jobTitle: null,
  startDate: null,
  endDate: null,
  responsibilities: null,
});

/**
 * Profile sections beyond work experience, as confirmed entry lines.
 * Education, training, languages, and skills are evidence too; a
 * narrative profile that names them should not see them dumped into
 * responsibilities.
 */
export interface ExtraSections {
  education: string[];
  training: string[];
  languages: string[];
  skills: string[];
}

export type ExtraSectionKind = keyof ExtraSections;

/**
 * One confirmed section entry in Real mode, with the backend
 * proposal that created it: the per-entry edit/delete identifier,
 * mirroring ConfirmedExperience.originProposalId.
 */
export interface SectionEntry {
  kind: ExtraSectionKind;
  entry: string;
  originProposalId: string;
}

export const emptyExtraSections = (): ExtraSections => ({
  education: [],
  training: [],
  languages: [],
  skills: [],
});

/** Which profile section is shown on Career Profile. */
export type ProfileFilter = "all" | "work" | ExtraSectionKind;

/** Header details for the demo resume. The API does not store them. */
export interface ContactDetails {
  email: string;
  location: string;
}

/** How many confirmed section entries the profile holds. */
export const sectionEntryCount = (sections: ExtraSections): number =>
  sections.education.length +
  sections.training.length +
  sections.languages.length +
  sections.skills.length;

/**
 * True when any section entry exists. A profile with sections but no
 * work experience (a student, a first-time job seeker) still has a
 * resume to generate; only a fully empty profile is blocked.
 */
export const hasSectionEntries = (sections: ExtraSections): boolean =>
  sectionEntryCount(sections) > 0;

/** Section lines ready to save: trimmed, with blank lines dropped. */
export const cleanSections = (sections: ExtraSections): ExtraSections => {
  const clean = (entries: string[]) =>
    entries.map((entry) => entry.trim()).filter(Boolean);
  return {
    education: clean(sections.education),
    training: clean(sections.training),
    languages: clean(sections.languages),
    skills: clean(sections.skills),
  };
};

/** False once a review holds nothing left to save. */
export const hasImportContent = (payload: ImportPayload): boolean =>
  payload.experiences.length > 0 ||
  hasSectionEntries(cleanSections(payload.sections));

/**
 * One Quick Build import, reviewed and confirmed as a batch: the
 * candidate identity, the experiences, the extra sections, and the
 * detected content language. Nothing here is invented; fields the
 * text does not provide stay null or empty and surface as gaps.
 */
export interface ImportPayload {
  name: string | null;
  tagline: string | null;
  experiences: Facts[];
  sections: ExtraSections;
  contentLanguage: Language | null;
  /** True when a long role sentence was shortened into a job title. */
  titleShortened: boolean;
  /** Pasted text minus the name, headings, and section entries. */
  leftover?: string;
}

/** Findings shown in the live preview before they are confirmed. */
export type PendingImport = Pick<ImportPayload, "experiences" | "sections">;

/** One entry in the profile activity list, newest first. */
export interface ActivityEntry {
  id: number;
  kind:
    | "confirmed"
    | "imported"
    | "edited"
    | "deleted"
    | "generated"
    | "entryAdded"
    | "entryEdited"
    | "entryDeleted";
  at: number;
  /** Snapshot label, for example "Senior Engineer, Northstar Bank". */
  label: string;
  /** Set for fact edits, so the entry can name the fact that changed. */
  fact?: FactKey;
}

/**
 * Coach messages are stored as translation keys so the whole conversation
 * re-renders when the language toggle changes. User messages keep the exact
 * text that was typed. Proposal messages carry a snapshot of the facts.
 * A dateChoice message offers to keep an unparseable date as written.
 */
export type Message =
  | {
      id: number;
      role: "coach";
      kind: "text";
      textKey: string;
      params?: Record<string, string>;
    }
  | { id: number; role: "user"; kind: "text"; text: string }
  /** Real mode: the agent reply exactly as the backend sent it. */
  | { id: number; role: "coach"; kind: "literal"; text: string }
  | {
      id: number;
      role: "coach";
      kind: "proposal";
      facts: Facts;
      /** Original responsibilities answers, for the before and after. */
      said?: string[];
      /** Composed positioned bullets, from the user's words only. */
      bullets?: string[];
    }
  | { id: number; role: "coach"; kind: "confirmed" }
  | { id: number; role: "coach"; kind: "dateChoice"; text: string };

type DistributiveOmit<T, K extends keyof T> = T extends unknown
  ? Omit<T, K>
  : never;

/** A message before the session assigns it an id. */
export type NewMessage = DistributiveOmit<Message, "id">;

export type InterviewPhase = "asking" | "proposal" | "confirmed";

/**
 * Splits a free-text responsibilities answer into bullet lines. List
 * markers already in the text (the API sends "- " lines) are dropped,
 * since every renderer draws its own bullet.
 */
export function responsibilityBullets(value: string): string[] {
  return value
    .split(/\n|;|(?<=[.!?])\s+/)
    .map((part) =>
      part
        .trim()
        .replace(/^[-*•–]\s+/, "")
        .replace(/[.!?]+$/, ""),
    )
    .filter((part) => part.length > 0);
}
