import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FACT_ORDER,
  emptyFacts,
  type ConfirmedExperience,
  type ExtraSections,
  type FactKey,
  type Facts,
  type InterviewPhase,
  type Language,
  type ExtraSectionKind,
  type Message,
  type SectionEntry,
} from "../types";
import type { InterviewEvents, InterviewState } from "./useInterview";
import type { QuickDraft, QuickDraftStore } from "./useRealQuickBuild";
import { useLanguage } from "../i18n/LanguageContext";
import { useProfileActivity } from "./useProfileActivity";
import { ApiError, NetworkError, careerApi } from "../services/apiClient";
import {
  experiencesFromProfile,
  factsFromApi,
  factsToApi,
  messagesFromSession,
  sectionEntriesFromProfile,
  sectionsFromEntries,
} from "../services/realMapping";
import { speak } from "./useSpeech";
import {
  importExperienceToApi,
  sectionsToApi,
} from "../services/textImport";

/**
 * Real mode: the same InterviewState shape the pages already render,
 * backed by the production API. The Java backend owns identity,
 * persistence, confirmation, and validation; this hook only mirrors
 * server state. Session detail is re-fetched after every mutation so
 * facts, messages, and version always come from the server.
 *
 * Gaps with no endpoint stay local and are documented in the README:
 * the summary, and a name edited on the profile page. The profile
 * sections (education, training, languages, skills) load from the
 * backend profile and edit/delete per entry. Quick Build paste
 * import runs against
 * the text import endpoint, and the resume header name comes from
 * the profile displayName until the user edits it locally.
 */
export function useRealInterview(
  /** Signed-in account, or null when Real mode is off or signed out. */
  accountEmail: string | null,
  events: InterviewEvents = {},
): InterviewState {
  const enabled = accountEmail !== null;
  const { language, t } = useLanguage();
  const nextId = useRef(1);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // An answer the server did not save goes back to the composer, and
  // survives the login screen. It keeps its key and session, so a
  // resend is recognized as the same turn.
  const [unsent, setUnsent] = useState<{
    email: string;
    text: string;
    sessionId: string;
    idempotencyKey: string;
  } | null>(null);
  const [confirmedExperiences, setConfirmedExperiences] = useState<
    ConfirmedExperience[]
  >([]);
  const [facts, setFacts] = useState<Facts>(emptyFacts);
  const [messages, setMessages] = useState<Message[]>([]);
  const [phase, setPhase] = useState<InterviewPhase>("asking");
  const [typing, setTyping] = useState(false);
  // Name edited in the profile page wins; otherwise the account
  // displayName from the profile response replaces the placeholder.
  const [editedName, setEditedName] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const candidateName = editedName ?? displayName;
  const [contentLanguage, setContentLanguage] = useState<Language | null>(
    null,
  );
  const [summaryOverride, setSummaryOverride] = useState<string | null>(null);
  const [sectionEntries, setSectionEntries] = useState<SectionEntry[]>([]);
  const extraSections = useMemo(
    () => sectionsFromEntries(sectionEntries),
    [sectionEntries],
  );
  const [generation, setGeneration] = useState<
    NonNullable<InterviewState["generation"]>
  >({ status: "idle", errorDetail: null });
  const profile = useProfileActivity(nextId);
  const { logActivity, touchProfile } = profile;

  // Unfinished Quick Build work, in memory only. Like the unsent
  // answer, it belongs to one account and no other can load it.
  const quickDraftRef = useRef<{ email: string; draft: QuickDraft } | null>(
    null,
  );
  const quickDrafts = useMemo<QuickDraftStore>(
    () => ({
      load: () =>
        quickDraftRef.current?.email === accountEmail
          ? quickDraftRef.current.draft
          : null,
      save: (draft) => {
        quickDraftRef.current =
          draft && accountEmail ? { email: accountEmail, draft } : null;
      },
    }),
    [accountEmail],
  );

  const sessionRef = useRef<{ id: string; version: number } | null>(null);
  // Conversation history from earlier experience cycles. The backend
  // runs one session per experience, but that is an implementation
  // detail: adding another experience continues the same thread, so
  // earlier messages stay visible in front of the new session's.
  const historyPrefixRef = useRef<Message[]>([]);
  const messagesRef = useRef<Message[]>([]);
  messagesRef.current = messages;
  const proposalRef = useRef<{ id: string; facts: Facts } | null>(null);
  const editingRef = useRef<FactKey | null>(null);
  const pollRef = useRef<number | null>(null);

  const showError = useCallback(
    (error: unknown) => {
      if (error instanceof NetworkError) {
        setErrorMessage(t("error.network"));
      } else if (error instanceof ApiError && error.status === 401) {
        setErrorMessage(t("error.unauthorized"));
      } else if (error instanceof ApiError) {
        const fields = error.fieldErrors
          ? Object.values(error.fieldErrors).join(" ")
          : "";
        setErrorMessage(fields || error.message);
      } else {
        setErrorMessage(t("error.network"));
      }
    },
    [t],
  );

  const applySession = useCallback(
    (detail: Awaited<ReturnType<typeof careerApi.getSession>>) => {
      sessionRef.current = {
        id: detail.sessionId,
        version: detail.sessionVersion,
      };
      setFacts(factsFromApi(detail.facts));
      const loaded = messagesFromSession(detail, () => nextId.current++);
      // The backend waits for the user to speak first, so the opening
      // question is added here. Deriving it on every refresh keeps it
      // in the thread after the first answer.
      const firstRole = detail.messages[0]?.role;
      if (!firstRole || firstRole === "USER") {
        loaded.unshift({
          id: nextId.current++,
          role: "coach",
          kind: "text",
          textKey:
            historyPrefixRef.current.length > 0
              ? "question.employerNext"
              : "question.employer",
        });
      }
      if (detail.status === "COMPLETED" && !detail.pendingProposal) {
        loaded.push({ id: nextId.current++, role: "coach", kind: "confirmed" });
      }
      setMessages([...historyPrefixRef.current, ...loaded]);
      if (detail.pendingProposal) {
        proposalRef.current = {
          id: detail.pendingProposal.proposalId,
          facts: factsFromApi(detail.pendingProposal.facts),
        };
        setPhase("proposal");
      } else {
        proposalRef.current = null;
        setPhase(detail.status === "COMPLETED" ? "confirmed" : "asking");
      }
    },
    [],
  );

  const refreshProfile = useCallback(async () => {
    const profileResponse = await careerApi.getProfile();
    setDisplayName(profileResponse.displayName?.trim() || null);
    setConfirmedExperiences(experiencesFromProfile(profileResponse.items));
    setSectionEntries(sectionEntriesFromProfile(profileResponse.items));
  }, []);

  const refreshSession = useCallback(async () => {
    if (!sessionRef.current) return null;
    const detail = await careerApi.getSession(sessionRef.current.id);
    applySession(detail);
    return detail;
  }, [applySession]);

  // Initial load: profile plus the current session. Creating a
  // session returns the existing in-progress one when there is one.
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    historyPrefixRef.current = [];
    // Errors from before this sign-in, such as the expired session
    // itself, no longer apply.
    setErrorMessage(null);
    setLoading(true);
    void (async () => {
      try {
        await refreshProfile();
        const session = await careerApi.createSession();
        if (cancelled) return;
        sessionRef.current = {
          id: session.sessionId,
          version: session.sessionVersion,
        };
        await refreshSession();
      } catch (error) {
        if (!cancelled) showError(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // Load once per sign-in; language changes must not reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
  }, []);

  const decide = useCallback(
    /** Resolves to false when the server did not take the decision. */
    async (
      decision: "ACCEPT" | "EDIT" | "REJECT",
      edited?: Facts,
    ): Promise<boolean> => {
      const session = sessionRef.current;
      const proposal = proposalRef.current;
      if (!session || !proposal || typing) return false;
      let saved = false;
      setTyping(true);
      try {
        await careerApi.confirmProposal(
          session.id,
          proposal.id,
          decision,
          session.version,
          edited ? factsToApi(edited) : undefined,
        );
        saved = true;
        editingRef.current = null;
        if (decision === "REJECT") {
          setPhase("asking");
        } else {
          setPhase("confirmed");
          logActivity(
            "confirmed",
            [proposal.facts.jobTitle, proposal.facts.employer]
              .filter(Boolean)
              .join(", "),
          );
          touchProfile();
        }
        await refreshProfile();
        await refreshSession();
        if (decision !== "REJECT") {
          setPhase("confirmed");
          setMessages((prev) =>
            prev[prev.length - 1]?.kind === "confirmed"
              ? prev
              : [
                  ...prev,
                  { id: nextId.current++, role: "coach", kind: "confirmed" },
                ],
          );
        }
      } catch (error) {
        showError(error);
        await refreshSession().catch(() => undefined);
      } finally {
        setTyping(false);
      }
      return saved;
    },
    [logActivity, refreshProfile, refreshSession, showError, touchProfile, typing],
  );

  const submitAnswer = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      const session = sessionRef.current;
      if (!text || typing || !session) return;
      events.onQuestionAnswered?.();
      const messageId = nextId.current++;
      setMessages((prev) => [
        ...prev,
        { id: messageId, role: "user", kind: "text", text },
      ]);
      const idempotencyKey =
        unsent?.text === text && unsent.sessionId === session.id
          ? unsent.idempotencyKey
          : crypto.randomUUID();
      setUnsent(null);
      const giveBack = () => {
        if (!accountEmail) return;
        setMessages((prev) => prev.filter((m) => m.id !== messageId));
        setUnsent({
          email: accountEmail,
          text,
          sessionId: session.id,
          idempotencyKey,
        });
      };
      setTyping(true);
      void (async () => {
        let delivered = false;
        try {
          if (editingRef.current && proposalRef.current) {
            const edited = {
              ...proposalRef.current.facts,
              [editingRef.current]: text,
            };
            setTyping(false);
            if (!(await decide("EDIT", edited))) giveBack();
            return;
          }
          await careerApi.submitTurn(
            session.id,
            text,
            session.version,
            idempotencyKey,
          );
          delivered = true;
          await refreshSession();
        } catch (error) {
          showError(error);
          const detail = await refreshSession().catch(() => null);
          // The reply can get lost after the server saved the turn.
          const lastAnswer = detail?.messages
            .filter((message) => message.role === "USER")
            .pop();
          const savedAnyway =
            detail !== null &&
            detail.sessionVersion > session.version &&
            lastAnswer?.content === text;
          if (!delivered && !savedAnyway) giveBack();
        } finally {
          setTyping(false);
        }
      })();
    },
    [accountEmail, decide, events, refreshSession, showError, typing, unsent],
  );

  const editFact = useCallback((fact: FactKey) => {
    editingRef.current = fact;
    setPhase("asking");
    setMessages((prev) => [
      ...prev,
      {
        id: nextId.current++,
        role: "coach",
        kind: "text",
        textKey: `question.${fact}`,
      },
    ]);
  }, []);

  const addAnotherExperience = useCallback(() => {
    // Keep the whole conversation: snapshot it as the history prefix,
    // open the next backend session behind the scenes, and have the
    // coach ask for the next company in the same thread. No blank
    // restart, no session-ended screen.
    historyPrefixRef.current = [...messagesRef.current];
    setTyping(true);
    void (async () => {
      try {
        const session = await careerApi.createSession();
        sessionRef.current = {
          id: session.sessionId,
          version: session.sessionVersion,
        };
        setPhase("asking");
        setFacts(emptyFacts());
        await refreshSession();
      } catch (error) {
        showError(error);
      } finally {
        setTyping(false);
      }
    })();
  }, [refreshSession, showError]);

  const startOver = useCallback(() => {
    // Confirmed experiences live on the server and are not wiped.
    // Start over cancels the current session and opens a fresh one.
    const session = sessionRef.current;
    historyPrefixRef.current = [];
    setUnsent(null);
    setTyping(true);
    void (async () => {
      try {
        if (session) {
          await careerApi
            .cancelSession(session.id, session.version)
            .catch(() => undefined);
        }
        const fresh = await careerApi.createSession();
        sessionRef.current = {
          id: fresh.sessionId,
          version: fresh.sessionVersion,
        };
        setPhase("asking");
        await refreshSession();
      } catch (error) {
        showError(error);
      } finally {
        setTyping(false);
      }
    })();
  }, [refreshSession, showError]);

  const updateConfirmedFact = useCallback(
    (id: number, fact: FactKey, value: string) => {
      const target = confirmedExperiences.find((e) => e.id === id);
      if (!target?.originProposalId) return;
      const updated = { ...target, [fact]: value };
      setConfirmedExperiences((prev) =>
        prev.map((e) => (e.id === id ? updated : e)),
      );
      void careerApi
        .updateExperience(target.originProposalId, factsToApi(updated))
        .then(() => {
          logActivity(
            "edited",
            [updated.jobTitle, updated.employer].filter(Boolean).join(", "),
            fact,
          );
          touchProfile();
          return refreshProfile();
        })
        .catch((error: unknown) => {
          showError(error);
          void refreshProfile().catch(() => undefined);
        });
    },
    [confirmedExperiences, logActivity, refreshProfile, showError, touchProfile],
  );

  const deleteExperience = useCallback(
    (id: number) => {
      const target = confirmedExperiences.find((e) => e.id === id);
      if (!target?.originProposalId) return;
      void careerApi
        .deleteExperience(target.originProposalId)
        .then(() => {
          logActivity(
            "deleted",
            [target.jobTitle, target.employer].filter(Boolean).join(", "),
          );
          touchProfile();
          return refreshProfile();
        })
        .catch(showError);
    },
    [confirmedExperiences, logActivity, refreshProfile, showError, touchProfile],
  );

  const listenToMessage = useCallback(
    (text: string) => {
      const session = sessionRef.current;
      if (!session) {
        speak(text, language);
        return;
      }
      void careerApi
        .synthesizeAudio(session.id, text)
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audio.onended = () => URL.revokeObjectURL(url);
          return audio.play();
        })
        .catch(() => {
          setErrorMessage(t("real.voiceFallback"));
          speak(text, language);
        });
    },
    [language, t],
  );

  const transcribeRecording = useCallback(
    async (audio: Blob, filename: string): Promise<string> => {
      const session = sessionRef.current;
      if (!session) throw new Error("No active session");
      const response = await careerApi.transcribeAudio(
        session.id,
        audio,
        filename,
      );
      return response.transcript;
    },
    [],
  );

  const generateResume = useCallback(() => {
    setGeneration({ status: "PENDING", errorDetail: null });
    void (async () => {
      try {
        const job = await careerApi.generateResume(language);
        if (!mountedRef.current) return;
        setGeneration({ status: job.status, errorDetail: job.errorDetail });
        if (job.status === "DONE" || job.status === "FAILED") return;
        if (pollRef.current) window.clearInterval(pollRef.current);
        pollRef.current = window.setInterval(() => {
          void careerApi
            .getGenerationJob(job.jobId)
            .then((polled) => {
              setGeneration({
                status: polled.status,
                errorDetail: polled.errorDetail,
              });
              if (polled.status === "DONE" || polled.status === "FAILED") {
                if (pollRef.current) window.clearInterval(pollRef.current);
                if (polled.status === "DONE") {
                  profile.markResumeGenerated();
                  events.onPdfDownloaded?.();
                }
              }
            })
            .catch((error: unknown) => {
              if (pollRef.current) window.clearInterval(pollRef.current);
              setGeneration({ status: "FAILED", errorDetail: null });
              showError(error);
            });
        }, 2000);
      } catch (error) {
        setGeneration({ status: "FAILED", errorDetail: null });
        showError(error);
      }
    })();
  }, [events, language, profile, showError]);

  const importText = useCallback(
    async (text: string, idempotencyKey: string) => {
      const result = await careerApi.importText(
        text,
        language,
        idempotencyKey,
      );
      if (result.language) setContentLanguage(result.language);
      if (result.status === "CONFIRMED") await refreshProfile();
      return result;
    },
    [language, refreshProfile],
  );

  const confirmTextImport = useCallback(
    async (
      importId: string,
      experiences: Facts[],
      sections: ExtraSections,
    ) => {
      const result = await careerApi.confirmTextImport(
        importId,
        experiences.map((experience) =>
          importExperienceToApi(experience, contentLanguage ?? language),
        ),
        sectionsToApi(sections),
      );
      const logged =
        result.confirmedExperiences > 0 ? experiences : [];
      for (const experience of logged) {
        logActivity(
          "imported",
          [experience.jobTitle, experience.employer]
            .filter(Boolean)
            .join(", "),
        );
      }
      touchProfile();
      await refreshProfile();
      return result;
    },
    [contentLanguage, language, logActivity, refreshProfile, touchProfile],
  );

  const addSectionEntry = useCallback(
    async (kind: ExtraSectionKind, entry: string) => {
      try {
        await careerApi.createSectionEntry(kind, entry);
      } catch (error) {
        showError(error);
        return false;
      }
      logActivity("entryAdded", entry);
      touchProfile();
      await refreshProfile().catch(showError);
      return true;
    },
    [logActivity, refreshProfile, showError, touchProfile],
  );

  const updateSectionEntry = useCallback(
    (originProposalId: string, entry: string) => {
      setSectionEntries((prev) =>
        prev.map((item) =>
          item.originProposalId === originProposalId
            ? { ...item, entry }
            : item,
        ),
      );
      void careerApi
        .updateSectionEntry(originProposalId, entry)
        .then(() => {
          logActivity("entryEdited", entry);
          touchProfile();
          return refreshProfile();
        })
        .catch((error: unknown) => {
          showError(error);
          void refreshProfile().catch(() => undefined);
        });
    },
    [logActivity, refreshProfile, showError, touchProfile],
  );

  const deleteSectionEntry = useCallback(
    (originProposalId: string) => {
      const target = sectionEntries.find(
        (item) => item.originProposalId === originProposalId,
      );
      void careerApi
        .deleteSectionEntry(originProposalId)
        .then(() => {
          if (target) logActivity("entryDeleted", target.entry);
          touchProfile();
          return refreshProfile();
        })
        .catch(showError);
    },
    [logActivity, refreshProfile, sectionEntries, showError, touchProfile],
  );

  const collectedCount = FACT_ORDER.filter((key) => facts[key]).length;

  return {
    candidateName,
    setCandidateName: (name) =>
      setEditedName(name?.trim() ? name.trim() : null),
    tagline: null,
    extraSections,
    // Real sections edit per entry through the actions below; the
    // block editor is Demo-only, so this stays a no-op here.
    updateExtraSection: () => undefined,
    sectionEntries,
    addSectionEntry,
    updateSectionEntry,
    deleteSectionEntry,
    contentLanguage,
    facts,
    confirmedExperiences,
    messages,
    phase,
    currentFact: FACT_ORDER.find((key) => !facts[key]) ?? "responsibilities",
    typing,
    collectedCount,
    confirmedCount: phase === "confirmed" ? FACT_ORDER.length : 0,
    activity: profile.activity,
    lastGeneratedAt: profile.lastGeneratedAt,
    lastProfileChangeAt: profile.lastProfileChangeAt,
    pendingDateChoice: null,
    coachingStep: null,
    coachingOriginal: null,
    summaryOverride,
    setSummaryOverride,
    submitAnswer,
    skipCoaching: () => undefined,
    acceptDateAsWritten: () => undefined,
    retryDate: () => undefined,
    confirmProposal: () => void decide("ACCEPT"),
    editFact,
    addAnotherExperience,
    startOver,
    updateConfirmedFact,
    deleteExperience,
    markResumeGenerated: () => {
      profile.markResumeGenerated();
      events.onPdfDownloaded?.();
    },
    importExperiences: () => undefined,
    importText,
    confirmTextImport,
    refreshProfile,
    quickDrafts,
    errorMessage,
    clearError: () => setErrorMessage(null),
    unsentAnswer: unsent && unsent.email === accountEmail ? unsent.text : null,
    discardUnsentAnswer: () => setUnsent(null),
    loading,
    rejectProposal: () => void decide("REJECT"),
    listenToMessage,
    transcribeRecording,
    generation,
    generateResume,
  };
}
