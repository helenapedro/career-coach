import { useCallback, useMemo, useRef, useState } from "react";
import {
  FACT_ORDER,
  cleanSections,
  emptyExtraSections,
  emptyFacts,
  hasSectionEntries,
  type ActivityEntry,
  type ConfirmedExperience,
  type ExtraSectionKind,
  type ExtraSections,
  type FactKey,
  type Facts,
  type ImportPayload,
  type InterviewPhase,
  type Language,
  type Message,
  type NewMessage,
  type SectionEntry,
} from "../types";
import {
  mockInterviewService,
  type InterviewService,
} from "../services/interviewService";
import { useLanguage } from "../i18n/LanguageContext";
import { useProfileActivity } from "./useProfileActivity";
import {
  composeBullets,
  isSkipAnswer,
  isThinResponsibilities,
} from "../services/coaching";

export interface InterviewState {
  /** Candidate name from import or the profile page; null if unknown. */
  candidateName: string | null;
  setCandidateName: (name: string | null) => void;
  /** Role or focus line for the resume header, when imported. */
  tagline: string | null;
  /** Education, training, languages, and skills evidence sections. */
  extraSections: ExtraSections;
  updateExtraSection: (kind: ExtraSectionKind, entries: string[]) => void;
  /**
   * Real mode only: confirmed section entries with their backend
   * identifiers, and the per-entry actions behind them. Absent in
   * Demo, where sections are local lines edited as a block.
   */
  sectionEntries?: SectionEntry[];
  /** Resolves to false when the entry could not be saved. */
  addSectionEntry?: (
    kind: ExtraSectionKind,
    entry: string,
  ) => Promise<boolean>;
  updateSectionEntry?: (originProposalId: string, entry: string) => void;
  deleteSectionEntry?: (originProposalId: string) => void;
  /** Detected language of imported content; summary follows it. */
  contentLanguage: Language | null;
  facts: Facts;
  confirmedExperiences: ConfirmedExperience[];
  messages: Message[];
  phase: InterviewPhase;
  currentFact: FactKey;
  typing: boolean;
  collectedCount: number;
  confirmedCount: number;
  activity: ActivityEntry[];
  /** When the resume PDF was last downloaded, or null. */
  lastGeneratedAt: number | null;
  /** When the confirmed profile last changed, or null. */
  lastProfileChangeAt: number | null;
  /** Unparseable date waiting on the use-as-written choice, if any. */
  pendingDateChoice: { fact: FactKey; value: string } | null;
  /** Responsibilities coaching step in progress, if any. */
  coachingStep: "scope" | "tools" | null;
  /** The thin responsibilities answer being coached, if any. */
  coachingOriginal: string | null;
  /** User-edited summary text; null means compose from confirmed facts. */
  summaryOverride: string | null;
  setSummaryOverride: (value: string | null) => void;
  submitAnswer: (text: string) => void;
  skipCoaching: () => void;
  acceptDateAsWritten: () => void;
  retryDate: () => void;
  confirmProposal: () => void;
  editFact: (fact: FactKey) => void;
  addAnotherExperience: () => void;
  startOver: () => void;
  updateConfirmedFact: (id: number, fact: FactKey, value: string) => void;
  deleteExperience: (id: number) => void;
  markResumeGenerated: () => void;
  /**
   * Quick Build import: adds parsed experiences after one batch
   * confirmation. Fields the text did not provide stay null and
   * surface as gaps, never invented.
   */
  importExperiences: (payload: ImportPayload) => void;
  /** Real mode only: plain-language error to show, or null. */
  errorMessage?: string | null;
  clearError?: () => void;
  /** Real mode: an answer the server refused because the session expired. */
  unsentAnswer?: string | null;
  discardUnsentAnswer?: () => void;
  /** Real mode only: initial profile/session load in progress. */
  loading?: boolean;
  /** Real mode only: reject the pending proposal. */
  rejectProposal?: () => void;
  /** Real mode only: speak via the synthesize endpoint, with fallback. */
  listenToMessage?: (text: string) => void;
  /** Real mode only: record-then-transcribe via the API. */
  transcribeRecording?: (audio: Blob, filename: string) => Promise<string>;
  /**
   * Real mode only: Quick Build text import against the backend.
   * The idempotency key is stable per paste attempt; confirming
   * refreshes the profile so experiences show solid everywhere.
   */
  importText?: (
    text: string,
    idempotencyKey: string,
  ) => Promise<import("../services/apiTypes").CareerTextImportResponse>;
  confirmTextImport?: (
    importId: string,
    experiences: Facts[],
    sections: ExtraSections,
  ) => Promise<
    import("../services/apiTypes").CareerTextImportConfirmationResponse
  >;
  /** Real mode only: re-read the confirmed profile from the backend. */
  refreshProfile?: () => Promise<void>;
  /** Real mode only: keeps unfinished Quick Build work, per account. */
  quickDrafts?: import("./useRealQuickBuild").QuickDraftStore;
  /** Real mode only: backend resume generation state and trigger. */
  generation?: {
    status: "idle" | "PENDING" | "PROCESSING" | "DONE" | "FAILED";
    errorDetail: string | null;
  };
  generateResume?: () => void;
}

/** Session events the prototype metrics instrument listens to. */
export interface InterviewEvents {
  onQuestionAnswered?: () => void;
  onPdfDownloaded?: () => void;
}

const firstMessage = (service: InterviewService, id: number): Message => ({
  id,
  role: "coach",
  kind: "text",
  textKey: service.questionKey(FACT_ORDER[0]),
});

const labelOf = (facts: Facts): string =>
  [facts.jobTitle, facts.employer].filter(Boolean).join(", ");

/**
 * Owns the whole session: confirmed experiences (the evidence base), the
 * experience currently being collected, messages, phase, activity, and
 * the timestamps behind the stale-resume hint. Single source of truth
 * for every progress indicator.
 *
 * Date answers are validated before recording. An unparseable date is
 * not saved; the coach asks again, and after a second failed attempt
 * offers to keep the value exactly as written.
 */
export function useInterview(
  service: InterviewService = mockInterviewService,
  events: InterviewEvents = {},
): InterviewState {
  const { language } = useLanguage();
  const nextId = useRef(2);
  const [facts, setFacts] = useState<Facts>(emptyFacts);
  const [confirmedExperiences, setConfirmedExperiences] = useState<
    ConfirmedExperience[]
  >([]);
  const [messages, setMessages] = useState<Message[]>([
    firstMessage(service, 1),
  ]);
  const [phase, setPhase] = useState<InterviewPhase>("asking");
  const [currentFact, setCurrentFact] = useState<FactKey>(FACT_ORDER[0]);
  const [editing, setEditing] = useState(false);
  const [typing, setTyping] = useState(false);
  const profile = useProfileActivity(nextId);
  const { logActivity, touchProfile } = profile;
  const [invalidDateAttempts, setInvalidDateAttempts] = useState(0);
  const [pendingDateChoice, setPendingDateChoice] = useState<{
    fact: FactKey;
    value: string;
  } | null>(null);
  const [coaching, setCoaching] = useState<{
    step: "scope" | "tools";
    answers: string[];
  } | null>(null);
  const [proposalCoaching, setProposalCoaching] = useState<{
    said: string[];
    bullets: string[];
  } | null>(null);
  const [summaryOverride, setSummaryOverride] = useState<string | null>(
    null,
  );
  const [candidateName, setCandidateNameState] = useState<string | null>(
    null,
  );
  const [tagline, setTagline] = useState<string | null>(null);
  const [extraSections, setExtraSections] =
    useState<ExtraSections>(emptyExtraSections);
  const [contentLanguage, setContentLanguage] = useState<Language | null>(
    null,
  );

  const setCandidateName = useCallback((name: string | null) => {
    setCandidateNameState(name?.trim() ? name.trim() : null);
  }, []);

  const updateExtraSection = useCallback(
    (kind: ExtraSectionKind, entries: string[]) => {
      setExtraSections((prev) => ({ ...prev, [kind]: entries }));
      touchProfile();
    },
    [touchProfile],
  );

  const push = useCallback((message: NewMessage) => {
    const id = nextId.current++;
    setMessages((prev) => [...prev, { ...message, id } as Message]);
  }, []);

  /** Records an accepted answer and moves the conversation forward. */
  const recordAnswer = useCallback(
    (
      fact: FactKey,
      value: string,
      info?: { said: string[]; bullets: string[] },
    ) => {
      const coachingInfo = info ?? proposalCoaching;
      if (info) setProposalCoaching(info);
      const updated: Facts = { ...facts, [fact]: value };
      setFacts(updated);
      setInvalidDateAttempts(0);
      setPendingDateChoice(null);
      setTyping(true);
      void service.submitAnswer(fact, value, facts).then((next) => {
        setTyping(false);
        if (editing) {
          setEditing(false);
          setPhase("proposal");
          push({ role: "coach", kind: "text", textKey: "proposal.updated" });
          push({
            role: "coach",
            kind: "proposal",
            facts: updated,
            said: coachingInfo?.said,
            bullets: coachingInfo?.bullets,
          });
        } else if (next) {
          setCurrentFact(next);
          push({
            role: "coach",
            kind: "text",
            textKey: service.questionKey(next),
          });
        } else {
          setPhase("proposal");
          push({ role: "coach", kind: "text", textKey: "proposal.intro" });
          push({
            role: "coach",
            kind: "proposal",
            facts: updated,
            said: coachingInfo?.said,
            bullets: coachingInfo?.bullets,
          });
        }
      });
    },
    [editing, facts, proposalCoaching, push, service],
  );

  /**
   * Ends responsibilities coaching: composes positioned bullets only
   * from the user's answers and records them as the fact.
   */
  const finishResponsibilities = useCallback(
    (answers: string[], positioned: boolean) => {
      const bullets = composeBullets(answers, language, positioned);
      setCoaching(null);
      recordAnswer("responsibilities", bullets.join("\n"), {
        said: answers,
        bullets,
      });
    },
    [language, recordAnswer],
  );

  /** Asks a coaching follow-up after the usual typing delay. */
  const askCoaching = useCallback(
    (textKey: string, params?: Record<string, string>) => {
      setTyping(true);
      window.setTimeout(() => {
        setTyping(false);
        push({ role: "coach", kind: "text", textKey, params });
      }, 600);
    },
    [push],
  );

  const submitAnswer = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text || typing || phase !== "asking") return;
      events.onQuestionAnswered?.();
      push({ role: "user", kind: "text", text });

      if (coaching) {
        if (isSkipAnswer(text)) {
          finishResponsibilities(
            coaching.answers,
            coaching.answers.length > 1,
          );
          return;
        }
        const answers = [...coaching.answers, text];
        if (coaching.step === "scope") {
          setCoaching({ step: "tools", answers });
          askCoaching("coaching.tools");
        } else {
          finishResponsibilities(answers, true);
        }
        return;
      }

      if (currentFact === "responsibilities") {
        if (editing) {
          finishResponsibilities([text], true);
        } else if (isThinResponsibilities(text)) {
          setCoaching({ step: "scope", answers: [text] });
          askCoaching("coaching.scope", { value: text });
        } else {
          finishResponsibilities([text], true);
        }
        return;
      }

      const validation = service.validateAnswer(
        currentFact,
        text,
        facts,
        language,
      );
      if (validation.ok) {
        recordAnswer(currentFact, validation.normalized);
        return;
      }

      // Not recorded. Ask again, and offer the escape hatch on the
      // second consecutive failure so the user is never trapped.
      const attempts = invalidDateAttempts + 1;
      setInvalidDateAttempts(attempts);
      setTyping(true);
      window.setTimeout(() => {
        setTyping(false);
        if (attempts >= 2) {
          setPendingDateChoice({ fact: currentFact, value: text });
          push({ role: "coach", kind: "dateChoice", text });
        } else {
          push({
            role: "coach",
            kind: "text",
            textKey:
              validation.reason === "order"
                ? "date.order"
                : currentFact === "endDate"
                  ? "date.invalidEnd"
                  : "date.invalidStart",
          });
        }
      }, 600);
    },
    [
      askCoaching,
      coaching,
      events,
      currentFact,
      editing,
      facts,
      finishResponsibilities,
      invalidDateAttempts,
      language,
      phase,
      push,
      recordAnswer,
      service,
      typing,
    ],
  );

  /** Skip action on a coaching follow-up: proceed with what exists. */
  const skipCoaching = useCallback(() => {
    if (!coaching || typing || phase !== "asking") return;
    push({
      role: "user",
      kind: "text",
      text: language === "pt" ? "Saltar" : "Skip",
    });
    finishResponsibilities(coaching.answers, coaching.answers.length > 1);
  }, [coaching, finishResponsibilities, language, phase, push, typing]);

  const acceptDateAsWritten = useCallback(() => {
    if (!pendingDateChoice || typing) return;
    recordAnswer(pendingDateChoice.fact, pendingDateChoice.value);
  }, [pendingDateChoice, recordAnswer, typing]);

  const retryDate = useCallback(() => {
    if (!pendingDateChoice) return;
    setPendingDateChoice(null);
    setInvalidDateAttempts(0);
    push({
      role: "coach",
      kind: "text",
      textKey: service.questionKey(pendingDateChoice.fact),
    });
  }, [pendingDateChoice, push, service]);

  const confirmProposal = useCallback(() => {
    if (phase !== "proposal") return;
    const now = Date.now();
    setConfirmedExperiences((prev) => [
      ...prev,
      { ...facts, id: nextId.current++, confirmedAt: now, source: "interview" },
    ]);
    touchProfile();
    logActivity("confirmed", labelOf(facts));
    setPhase("confirmed");
    push({ role: "coach", kind: "confirmed" });
  }, [facts, logActivity, phase, push, touchProfile]);

  const editFact = useCallback(
    (fact: FactKey) => {
      if (phase !== "proposal") return;
      setEditing(true);
      setCoaching(null);
      setCurrentFact(fact);
      setPhase("asking");
      setInvalidDateAttempts(0);
      setPendingDateChoice(null);
      push({
        role: "coach",
        kind: "text",
        textKey:
          fact === "employer" && confirmedExperiences.length > 0
            ? "question.employerNext"
            : service.questionKey(fact),
      });
    },
    [confirmedExperiences.length, phase, push, service],
  );

  const addAnotherExperience = useCallback(() => {
    if (phase !== "confirmed") return;
    setFacts(emptyFacts());
    setCurrentFact(FACT_ORDER[0]);
    setEditing(false);
    setCoaching(null);
    setProposalCoaching(null);
    setInvalidDateAttempts(0);
    setPendingDateChoice(null);
    setPhase("asking");
    push({ role: "coach", kind: "text", textKey: "question.employerNext" });
  }, [phase, push]);

  const startOver = useCallback(() => {
    setFacts(emptyFacts());
    setConfirmedExperiences([]);
    profile.resetActivity();
    setPhase("asking");
    setCurrentFact(FACT_ORDER[0]);
    setEditing(false);
    setCoaching(null);
    setProposalCoaching(null);
    setSummaryOverride(null);
    setCandidateNameState(null);
    setTagline(null);
    setExtraSections(emptyExtraSections());
    setContentLanguage(null);
    setTyping(false);
    setInvalidDateAttempts(0);
    setPendingDateChoice(null);
    setMessages([firstMessage(service, nextId.current++)]);
  }, [profile, service]);

  const updateConfirmedFact = useCallback(
    (id: number, fact: FactKey, value: string) => {
      const target = confirmedExperiences.find((e) => e.id === id);
      if (!target) return;
      const updated = { ...target, [fact]: value };
      setConfirmedExperiences((prev) =>
        prev.map((experience) => (experience.id === id ? updated : experience)),
      );
      logActivity("edited", labelOf(updated), fact);
      touchProfile();
    },
    [confirmedExperiences, logActivity, touchProfile],
  );

  const deleteExperience = useCallback(
    (id: number) => {
      const target = confirmedExperiences.find((e) => e.id === id);
      if (!target) return;
      if (confirmedExperiences.length === 1) setSummaryOverride(null);
      setConfirmedExperiences((prev) =>
        prev.filter((experience) => experience.id !== id),
      );
      logActivity("deleted", labelOf(target));
      touchProfile();
    },
    [confirmedExperiences, logActivity, touchProfile],
  );

  const importExperiences = useCallback(
    (payload: ImportPayload) => {
      const sections = cleanSections(payload.sections);
      if (
        payload.experiences.length === 0 &&
        !hasSectionEntries(sections)
      ) {
        return;
      }
      const now = Date.now();
      const imported: ConfirmedExperience[] = payload.experiences.map(
        (facts) => ({
          ...facts,
          id: nextId.current++,
          confirmedAt: now,
          source: "import",
        }),
      );
      setConfirmedExperiences((prev) => [...prev, ...imported]);
      if (payload.name) setCandidateNameState(payload.name);
      if (payload.tagline) setTagline(payload.tagline);
      if (payload.contentLanguage) {
        setContentLanguage(payload.contentLanguage);
      }
      setExtraSections((prev) => ({
        education: [...prev.education, ...sections.education],
        training: [...prev.training, ...sections.training],
        languages: [...prev.languages, ...sections.languages],
        skills: [...prev.skills, ...sections.skills],
      }));
      for (const experience of imported) {
        logActivity("imported", labelOf(experience));
      }
      if (imported.length === 0) {
        for (const entries of Object.values(sections)) {
          for (const entry of entries) logActivity("entryAdded", entry);
        }
      }
      touchProfile();
    },
    [logActivity, touchProfile],
  );

  const markResumeGenerated = useCallback(() => {
    profile.markResumeGenerated();
    events.onPdfDownloaded?.();
  }, [events, profile]);

  const collectedCount = useMemo(
    () =>
      Math.min(
        FACT_ORDER.length,
        FACT_ORDER.filter((key) => facts[key]).length + (coaching ? 1 : 0),
      ),
    [coaching, facts],
  );
  const confirmedCount = phase === "confirmed" ? FACT_ORDER.length : 0;

  return {
    candidateName,
    setCandidateName,
    tagline,
    extraSections,
    updateExtraSection,
    contentLanguage,
    facts,
    confirmedExperiences,
    messages,
    phase,
    currentFact,
    typing,
    collectedCount,
    confirmedCount,
    activity: profile.activity,
    lastGeneratedAt: profile.lastGeneratedAt,
    lastProfileChangeAt: profile.lastProfileChangeAt,
    pendingDateChoice,
    coachingStep: coaching?.step ?? null,
    coachingOriginal: coaching?.answers[0] ?? null,
    summaryOverride,
    setSummaryOverride,
    submitAnswer,
    skipCoaching,
    acceptDateAsWritten,
    retryDate,
    confirmProposal,
    editFact,
    addAnotherExperience,
    startOver,
    updateConfirmedFact,
    deleteExperience,
    markResumeGenerated,
    importExperiences,
  };
}
