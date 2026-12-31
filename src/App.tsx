import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { hasSectionEntries, sectionEntryCount, type Depth, type View } from "./types";
import { useInterview } from "./hooks/useInterview";
import { useRealInterview } from "./hooks/useRealInterview";
import { useAuth, type AuthState } from "./hooks/useAuth";
import { usePrototypeMetrics } from "./hooks/usePrototypeMetrics";
import { mockInterviewService } from "./services/interviewService";
import { useLanguage } from "./i18n/LanguageContext";
import { ConfirmDeleteDialog } from "./components/ConfirmDeleteDialog";
import type { ResumeStyle } from "./components/ResumeOptions";
import { Sidebar } from "./components/Sidebar";
import { BottomNav } from "./components/BottomNav";
import { TopBar } from "./components/TopBar";
import { LoginPage } from "./components/LoginPage";
import { InterviewsPage } from "./pages/InterviewsPage";
import { CareerProfilePage } from "./pages/CareerProfilePage";
import { ResumesPage } from "./pages/ResumesPage";

/**
 * The account boundary. Everything below it is rebuilt when the
 * account changes, so no state can pass from one person to the next.
 * Keep account data inside Workspace; state added here, in a module
 * variable, or in localStorage escapes the reset.
 */
export default function App() {
  const auth = useAuth();
  // Resetting the demo rebuilds the workspace in the same way.
  const [demoRun, setDemoRun] = useState(0);
  return (
    <Workspace
      key={`${auth.accountEpoch}:${demoRun}`}
      auth={auth}
      onResetDemo={() => setDemoRun((run) => run + 1)}
    />
  );
}

function Workspace({
  auth,
  onResetDemo,
}: {
  auth: AuthState;
  onResetDemo: () => void;
}) {
  const { t } = useLanguage();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resumeStyle, setResumeStyle] = useState<ResumeStyle>({
    serif: false,
    includeSummary: true,
  });
  const [view, setView] = useState<View>("interviews");
  // Hybrid by default: Quick Build first, Guided Build on request or
  // when an important gap earns an offer. The user controls the depth.
  const [depth, setDepth] = useState<Depth>("quick");
  const metrics = usePrototypeMetrics();
  const events = useMemo(
    () => ({
      onQuestionAnswered: metrics.recordQuestionAnswered,
      onPdfDownloaded: metrics.recordPdfDownloaded,
    }),
    [metrics.recordQuestionAnswered, metrics.recordPdfDownloaded],
  );
  const demoInterview = useInterview(mockInterviewService, events);
  const realInterview = useRealInterview(
    auth.mode === "real" ? auth.email : null,
    events,
  );
  const interview = auth.mode === "real" ? realInterview : demoInterview;
  // Dismissed Guided offers stay dismissed for the session, wherever
  // the user navigates. No nagging.
  const [dismissedGapIds, setDismissedGapIds] = useState<Set<string>>(
    new Set(),
  );
  const dismissGap = useCallback((gapId: string) => {
    setDismissedGapIds((prev) => new Set(prev).add(gapId));
  }, []);

  // First draft moment: the first confirmed or imported evidence,
  // whether an experience or a section entry.
  const hasDraft =
    interview.confirmedExperiences.length > 0 ||
    hasSectionEntries(interview.extraSections);
  useEffect(() => {
    if (hasDraft) metrics.markFirstDraft();
  }, [hasDraft, metrics]);

  const confirmedTotal =
    interview.confirmedExperiences.length +
    sectionEntryCount(interview.extraSections);

  const needsLogin = auth.mode === "real" && auth.email === null;

  // Signing in always lands on Interviews, whatever page was open
  // when Real mode was switched on or the session expired.
  const wasNeedingLogin = useRef(needsLogin);
  useEffect(() => {
    if (wasNeedingLogin.current && !needsLogin) setView("interviews");
    wasNeedingLogin.current = needsLogin;
  }, [needsLogin]);

  // Real mode before sign-in is a login-only layout: brand, mode
  // toggle, and language toggle stay, but no app routes render, so
  // sidebar, bottom navigation, breadcrumb, and the profile card
  // cannot leak into the unauthenticated state.
  if (needsLogin) {
    return (
      <div className="flex min-h-screen flex-col">
        <TopBar
          view={view}
          mode={auth.mode}
          email={auth.email}
          onModeChange={auth.setMode}
          onLogout={auth.logout}
          loginOnly
        />
        <main className="flex flex-1 items-center justify-center px-4 py-10">
          <LoginPage
            sessionExpired={auth.sessionExpired}
            onLogin={auth.login}
            onRegister={auth.register}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar
        view={view}
        candidateName={interview.candidateName}
        collectedCount={interview.collectedCount}
        confirmedExperienceCount={interview.confirmedExperiences.length}
        confirmedTotal={confirmedTotal}
        justConfirmed={interview.phase === "confirmed"}
        onNavigate={setView}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          view={view}
          mode={auth.mode}
          email={auth.email}
          onModeChange={auth.setMode}
          onLogout={auth.logout}
        />
        <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 pb-28 pt-6 sm:px-5 md:px-10 md:pb-8 md:pt-8">
          {view === "interviews" && (
            <InterviewsPage
              interview={interview}
              mode={auth.mode}
              depth={depth}
              onDepthChange={setDepth}
              onNavigate={setView}
              onTopicAnswered={metrics.recordQuestionAnswered}
              onResetDemo={() => setConfirmingReset(true)}
            />
          )}
          {view === "profile" && (
            <CareerProfilePage interview={interview} mode={auth.mode} onNavigate={setView} />
          )}
          {view === "resumes" && (
            <ResumesPage
              interview={interview}
              mode={auth.mode}
              depth={depth}
              onDepthChange={setDepth}
              metrics={metrics}
              dismissedGapIds={dismissedGapIds}
              onDismissGap={dismissGap}
              onNavigate={setView}
              resumeStyle={resumeStyle}
              onResumeStyle={setResumeStyle}
            />
          )}
        </main>
      </div>
      <BottomNav
        view={view}
        confirmedTotal={confirmedTotal}
        onNavigate={setView}
      />
      {confirmingReset && (
        <ConfirmDeleteDialog
          title={t("demo.resetTitle")}
          body={t("demo.resetBody")}
          confirmLabel={t("demo.reset")}
          onCancel={() => setConfirmingReset(false)}
          onConfirm={onResetDemo}
        />
      )}
    </div>
  );
}
