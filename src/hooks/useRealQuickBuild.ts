import { useEffect, useRef, useState } from "react";
import {
  type ExtraSections,
  type Facts,
  type ImportPayload,
  type Language,
} from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import { ApiError, NetworkError } from "../services/apiClient";
import type {
  CareerTextImportConfirmationResponse,
  CareerTextImportResponse,
} from "../services/apiTypes";
import {
  factsFromImport,
  importFieldErrors,
  sectionsFromImport,
  type ImportFieldErrors,
} from "../services/textImport";

export interface RealQuickBuildActions {
  importText: (
    text: string,
    idempotencyKey: string,
  ) => Promise<CareerTextImportResponse>;
  confirmTextImport: (
    importId: string,
    experiences: Facts[],
    sections: ExtraSections,
  ) => Promise<CareerTextImportConfirmationResponse>;
  refreshProfile: () => Promise<void>;
  drafts: QuickDraftStore;
}

export type QuickStage = "paste" | "review" | "empty" | "done";

/** Unfinished import work: the pasted text and any review edits. */
export interface QuickDraft {
  text: string;
  stage: Exclude<QuickStage, "done">;
  payload: ImportPayload | null;
  importId: string | null;
  contentLanguage: Language | null;
  attempt: { signature: string; key: string } | null;
}

/** Outlives the Quick Build card, which unmounts on the login screen. */
export interface QuickDraftStore {
  load: () => QuickDraft | null;
  save: (draft: QuickDraft | null) => void;
}

export const MAX_IMPORT_TEXT = 30000;
const wait = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

/**
 * Real mode Quick Build state: paste, backend extraction, batch
 * review, one confirmation. The idempotency key is stable per
 * paste attempt, so retries (including after a 409 in-progress
 * response, retried here with a brief wait) replay the same import
 * instead of creating a second one. Editing the text starts a new
 * attempt with a new key.
 *
 * Unfinished work is mirrored into the draft store, so an expired
 * session or a visit to another page does not lose it.
 */
export function useRealQuickBuild(actions: RealQuickBuildActions) {
  const { language, t } = useLanguage();
  const { drafts } = actions;
  const [restored] = useState(drafts.load);
  const [text, setText] = useState(restored?.text ?? "");
  const [stage, setStage] = useState<QuickStage>(restored?.stage ?? "paste");
  const [payload, setPayloadState] = useState<ImportPayload | null>(
    restored?.payload ?? null,
  );
  const [importId, setImportId] = useState<string | null>(
    restored?.importId ?? null,
  );
  const [busy, setBusy] = useState<"importing" | "confirming" | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ImportFieldErrors>({});
  const [generalErrors, setGeneralErrors] = useState<string[]>([]);
  const [contentLanguage, setContentLanguage] = useState<Language | null>(
    restored?.contentLanguage ?? null,
  );
  const [done, setDone] = useState<{
    confirmed: number;
    skipped: number;
    already: boolean;
  } | null>(null);
  const attemptRef = useRef(restored?.attempt ?? null);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Runs after every render: the store is a ref, so this is cheap,
  // and it always holds the attempt key that a retry must reuse.
  useEffect(() => {
    drafts.save(
      stage === "done" || (!text && !payload)
        ? null
        : {
            text,
            stage,
            payload,
            importId,
            contentLanguage,
            attempt: attemptRef.current,
          },
    );
  });

  const describeError = (caught: unknown): string => {
    if (caught instanceof NetworkError) return t("error.network");
    if (caught instanceof ApiError) {
      if (
        caught.code === "AGENT_UNAVAILABLE" ||
        caught.code === "AGENT_RESPONSE_INVALID"
      )
        return t("quick.errorAgent");
      if (caught.code === "CAREER_TEXT_IMPORT_NOT_FOUND")
        return t("quick.errorNotFound");
      if (caught.code === "INVALID_REQUEST" || caught.status === 400)
        return t("quick.errorInvalid");
      if (caught.code === "TEXT_IMPORT_IN_PROGRESS")
        return t("quick.errorInProgress");
      return caught.message;
    }
    return t("error.network");
  };

  const build = async () => {
    if (busy || !text.trim()) return;
    if (text.length > MAX_IMPORT_TEXT) {
      setError(t("quick.tooLong"));
      return;
    }
    const signature = `${language}:${text}`;
    if (attemptRef.current?.signature !== signature) {
      attemptRef.current = { signature, key: crypto.randomUUID() };
    }
    const key = attemptRef.current.key;
    setBusy("importing");
    setError(null);
    try {
      for (let attempt = 0; ; attempt++) {
        try {
          const result = await actions.importText(text, key);
          setImportId(result.importId);
          setContentLanguage(result.language);
          setFieldErrors({});
          setGeneralErrors([]);
          if (result.status === "CONFIRMED") {
            setDone({
              confirmed: result.experiences.length,
              skipped: 0,
              already: true,
            });
            setStage("done");
          } else if (
            result.experiences.length === 0 &&
            Object.values(sectionsFromImport(result.sections)).every(
              (entries) => entries.length === 0,
            )
          ) {
            setStage("empty");
          } else {
            setPayloadState({
              name: null,
              tagline: null,
              experiences: result.experiences.map(factsFromImport),
              sections: sectionsFromImport(result.sections),
              contentLanguage: result.language,
              titleShortened: false,
            });
            setStage("review");
          }
          return;
        } catch (caught) {
          const inProgress =
            caught instanceof ApiError &&
            caught.code === "TEXT_IMPORT_IN_PROGRESS";
          if (!inProgress || attempt >= 4) throw caught;
          setWaiting(true);
          await wait(1500);
          // Gone from the screen, perhaps because someone else signed
          // in: retrying would send this text to their account.
          if (!mountedRef.current) return;
        }
      }
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setWaiting(false);
      setBusy(null);
    }
  };

  const confirm = async () => {
    if (busy || !payload || !importId) return;
    setBusy("confirming");
    setError(null);
    try {
      const result = await actions.confirmTextImport(
        importId,
        payload.experiences,
        payload.sections,
      );
      setDone({
        confirmed: result.confirmedExperiences + result.confirmedSections,
        skipped: result.skippedDuplicates + result.skippedSectionDuplicates,
        already: false,
      });
      setStage("done");
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        caught.code === "TEXT_IMPORT_ALREADY_CONFIRMED"
      ) {
        await actions.refreshProfile().catch(() => undefined);
        setDone({
          confirmed: payload.experiences.length,
          skipped: 0,
          already: true,
        });
        setStage("done");
      } else if (
        caught instanceof ApiError &&
        caught.code === "VALIDATION_ERROR"
      ) {
        const { placed, general } = importFieldErrors(caught.fieldErrors);
        setFieldErrors(placed);
        setGeneralErrors(general);
        setError(t("quick.errorFixFields"));
      } else {
        setError(describeError(caught));
      }
    } finally {
      setBusy(null);
    }
  };

  const setPayload = (next: ImportPayload) => {
    setPayloadState(next);
    setFieldErrors({});
    setGeneralErrors([]);
  };

  const reset = () => {
    attemptRef.current = null;
    setText("");
    setPayloadState(null);
    setImportId(null);
    setDone(null);
    setError(null);
    setFieldErrors({});
    setGeneralErrors([]);
    setStage("paste");
  };

  return {
    text,
    setText,
    stage,
    setStage,
    payload,
    setPayload,
    busy,
    waiting,
    error,
    fieldErrors,
    generalErrors,
    contentLanguage,
    done,
    build,
    confirm,
    reset,
  };
}
