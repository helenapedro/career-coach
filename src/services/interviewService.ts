import { FACT_ORDER, type FactKey, type Facts, type Language } from "../types";
import type { TranslationKey } from "../i18n/en";
import {
  validateDateAnswer,
  type DateValidation,
} from "./dateValidation";

/**
 * The interview flow sits behind this interface so the mock below can be
 * replaced by a real client for the Resume Feedback Platform API later.
 * The real service would call the Java backend, which owns identity,
 * persistence, confirmation, and final validation of every fact. This
 * prototype keeps everything local and mirrors the date validation rule
 * on the client so the experience can be tested.
 */
export interface InterviewService {
  /** Translation key of the coach question for a fact. */
  questionKey(fact: FactKey): TranslationKey;
  /**
   * Checks an answer before it is recorded. Date answers are validated
   * and normalized; other facts pass through as typed.
   */
  validateAnswer(
    fact: FactKey,
    value: string,
    facts: Facts,
    language: Language,
  ): DateValidation;
  /**
   * Records an answer and resolves with the next fact to ask about,
   * or null when every fact is collected and a proposal can be shown.
   */
  submitAnswer(
    fact: FactKey,
    value: string,
    facts: Facts,
  ): Promise<FactKey | null>;
}

const QUESTION_KEYS: Record<FactKey, TranslationKey> = {
  employer: "question.employer",
  jobTitle: "question.jobTitle",
  startDate: "question.startDate",
  endDate: "question.endDate",
  responsibilities: "question.responsibilities",
};


/** Simulated coach thinking time, so the typing indicator is visible. */
const REPLY_DELAY_MS = 600;

export const mockInterviewService: InterviewService = {
  questionKey(fact) {
    return QUESTION_KEYS[fact];
  },

  validateAnswer(fact, value, facts, language) {
    if (fact === "startDate" || fact === "endDate") {
      return validateDateAnswer(fact, value, facts, language);
    }
    return { ok: true, normalized: value };
  },

  submitAnswer(fact, value, facts) {
    const updated: Facts = { ...facts, [fact]: value };
    const next = FACT_ORDER.find((key) => !updated[key]) ?? null;
    return new Promise((resolve) => {
      window.setTimeout(() => resolve(next), REPLY_DELAY_MS);
    });
  },
};
