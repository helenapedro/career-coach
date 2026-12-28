# Career Coach client

A standalone front-end prototype of the Career Coach workspace: a guided
career profile interview, a career profile page, and a resumes page. It
exists to test Career Profile Agent features outside the production
Resume Feedback Platform before they are integrated into it.

Two modes, switchable in the top bar and always badged so mock data
is never confused with real data:

- Demo (default): everything is local and mocked. No backend is
  called, no login, and facts you confirm stay in the session only.
- Real API: email sign-in against the production Resume Feedback
  Platform API. Confirmed facts are saved to the real career
  profile. Use a fresh test account, never a personal account.

## Philosophy (v6, Hybrid)

Helena's Resume Builder philosophy, demonstrated by this prototype:

- Don't interrogate. Understand. The AI collects information
  intelligently instead of asking questions just because a form
  exists. Quick Build starts from what the user already has.
- Show progress through results. The user sees the resume taking
  shape early: the live draft sheet sits beside the chat and fills
  as answers arrive, the in-progress experience dashed with a
  pending label until it is confirmed.
- User controls the depth. Quick Build or Guided Build, their
  choice, switchable at any time without losing confirmed data.
- Hybrid: start with Quick Build, offer Guided Build only when an
  important gap is identified. Gaps are shown as gaps in the draft,
  never filled with invented content, and dismissing an offer hides
  it for the session with no nagging.
- Product metrics: the percent of users who generate a first draft,
  the time to the first version, and the abandonment rate during
  the process. A discreet prototype metrics panel on the Resumes
  page demonstrates these at session scale: first draft reached,
  time to first draft, Guided offers accepted over shown and
  dismissed, questions answered, PDF downloads.

## What v6 fixed

Helena tested v5 with a real narrative Portuguese profile summary
and it failed instructively. v6 fixes those failures:

- Identity: Quick Build extracts the candidate name from the first
  line (a short capitalized line, or "Name, description...") and
  the resume header, PDF filename, and sidebar user card use it.
  The name is editable in the import review and on the Career
  Profile page. A fictional placeholder is never shown over
  imported content; unknown names show an honest "Your name" and
  the review asks for it.
- Section-aware parsing: narrative profiles with labeled sections
  in Portuguese or English (Funcao e foco / Role, Habilitacoes
  literarias / Education, Formacao profissional / Professional
  training, Experiencia / Experience, Linguas / Languages,
  Competencias / Skills, matched with or without accents) map to
  profile sections. Education, training, languages, and skills are
  their own sections on the profile page, in the preview, and in
  the PDF; training stands alone rather than joining education.
  The role sentence becomes the tagline plus a short job title,
  and responsibilities come only from the Experience section.
  Structured resumes keep parsing as before, including section
  headings for education, training, languages, and skills.
- Import review with confidence: every extracted field is editable
  inline before the single batch confirmation. Low-confidence
  warnings (missing name, a title that reads like a sentence, an
  employer that looks like a sentence fragment, missing employer,
  missing dates) invite correction and never block. Fragment
  detection ignores legal suffixes such as Lda or Inc. The same
  checks feed Guided Build offers after confirmation.
- Summary guardrails: keyword theme claims are removed entirely.
  A false "team leadership" claim matched from maintenance
  management wording proved a summary must never claim what the
  facts do not support. The summary now composes only from job
  title, whole years when dates parse, and role and employer
  counts, in the content language.
- Content language detection: a stopword and section-label
  heuristic detects Portuguese versus English in pasted text. When
  it differs from the interface, a dismissible banner offers to
  switch; the summary and document headings follow the content
  language either way, so the sheet never mixes languages.
- Sidebar progress semantics: while an interview cycle is being
  collected the bar tracks that cycle (0 to 5 facts); once
  experiences are confirmed and no cycle is in progress, the bar
  is full and the label counts confirmed experiences. It never
  reads 0% beside a confirmed draft.

Real extraction in the platform is model-based in the backend.
The prototype parsers are heuristics with honest limits, which is
exactly why the import review with confidence warnings exists.

## What it does (v6)

- Quick Build entry (the default): paste resume text, or use the
  sample resume, and a heuristic mock parser extracts experiences
  (title and employer headers, date-range lines, bullet lines).
  Dates that parse are normalized; dates that do not, such as
  year-only ranges, are kept as written and flagged as gaps. The
  user reviews what was understood and confirms once for the whole
  import; imported facts carry an "Imported from your resume"
  source note and stay editable and deletable. When nothing
  structured can be read, the fallback asks only for job title and
  employer inline and keeps the pasted text as the responsibilities.
  Right after confirming, the user lands on the draft preview with
  the Professional Summary already proposed.
- Gap detection with a high bar, only gaps that change the result:
  missing job title, missing employer, missing or unreadable
  dates, and responsibilities too thin to position the candidate
  (the v4 thin heuristic, or any fragment bullet such as
  "Research"). Gaps are marked in the preview sheet where they
  occur, and each becomes one Guided Build offer card stating what
  is missing, why it matters, and the estimated effort in
  questions. Accepting runs focused coaching for that gap only:
  the v4 responsibilities cycle, two validated date questions, or
  one title or employer question. Completing it updates the
  profile, the preview, and the summary.
- Depth control on the Interviews and Resumes pages: Quick Build
  or Guided Build, switchable freely, confirmed data always kept.
  Nobody is forced through a mode gate before seeing a draft.
- Live draft beside the chat on the Interviews page, replacing the
  old facts panel: confirmed experiences solid, the in-progress
  experience dashed with a pending label, gap markers visible. The
  small progress pill in the chat header is the only
  checklist-style indicator. On small screens the sheet sits behind
  a Chat / Preview toggle with a dot on Preview when the draft
  updates while chatting.
- Mobile layout under 768px: fixed bottom navigation with the
  three destinations, icons plus labels, thumb reachable, sidebar
  hidden; no horizontal overflow; breadcrumb hidden, language
  toggle always reachable; action buttons wrap; a sticky Download
  PDF bar above the bottom navigation on the Resumes page.

- Guided interview that collects one work experience at a time: employer,
  job title, start date, end date, responsibilities. Nothing is added to
  the profile until the user reviews the proposal and confirms it. A
  fact can be edited from the proposal before confirming.
- Date answers are validated before they are recorded. Month and year
  in English or Portuguese, MM/YYYY, and YYYY-MM are accepted and
  normalized (for example "03/2022" becomes "March 2022"); present is
  accepted for an end date. A date the coach cannot read, or an end
  date before the start date, is not saved: the coach asks again with
  examples, and after a second failed attempt offers to keep the value
  exactly as written so the user is never trapped.
- Responsibilities are coached, not just recorded: making talent
  visible. A thin answer (under about eight words, or short with no
  scope, tool, or outcome signal, for example "Research") triggers up
  to two targeted follow-ups, scope first, then tools and outcome.
  Metrics are asked for when they exist, never invented, and never
  pressured: each follow-up has a Skip action, and typed skip works
  too. Positioned bullets are composed only from the user's own
  answers, rearranged and capitalized with a strong verb prefixed
  where safe; nothing the user did not state is added. Skipping every
  follow-up keeps the original answer honestly. The proposal shows
  "You said" beside the proposed bullets, with a note that only the
  user's words were used and they confirm the final wording. The
  confirmed fact, profile, resume preview, and PDF all use the
  composed bullets. Editing responsibilities from the proposal
  re-composes bullets from the new text. A rich answer goes straight
  to the proposal without follow-ups.
- The resume carries a Professional Summary composed only from
  confirmed experiences: most recent job title, total span in years
  when the dates parse (omitted when they do not), and number of
  roles and employers. No keyword theme claims. Skills, tools,
  metrics, and years are never
  invented. The summary shows in the preview under the header and in
  the PDF in the same position. It can be edited inline on the
  Resumes page and persists until the Regenerate summary action
  recomposes it from the current confirmed facts. Editing the
  summary is a document change, not a profile change, so it does not
  trigger the stale hint by itself.
- After confirming, the coach offers to add another experience, which
  starts a fresh five-question cycle. Confirmed experiences accumulate
  in the session.
- The Career Profile page is a knowledge base, not a document:
  sections of confirmed facts (identity, work experience, and the
  education, training, languages, and skills sections imports can
  carry), each fact with
  a confirmed badge, a source note with the confirmation date, and
  inline edit and delete controls. A guidance card tracks completeness
  and the next step, and a recent activity list records confirmations,
  edits, deletions, and downloads.
- The Resumes page is the document view over that evidence: a live A4
  preview sheet rendered from the confirmed experiences, updating as
  the profile changes, with a Download PDF action above it. If the
  profile changes after a download, a stale hint warns that the file
  may be out of date. PDF generation is a mock built entirely in the
  browser with jsPDF. Nothing is uploaded.
- English and Portugal Portuguese UI, switchable live from the top bar,
  including the conversation history. The generated PDF uses the
  current UI language for its section labels.
- Optional voice: Listen buttons use speech synthesis, preferring
  natural or neural browser voices in the target language when they
  exist. The mic button uses speech recognition when the browser
  supports it. Transcripts land in the composer for review and are
  never sent automatically.

Progress semantics: the chat pill and facts panel track the
experience currently being collected (0 to 5 facts). The sidebar
bar does the same while a cycle is in progress; once experiences
are confirmed and no cycle is in progress, the bar is full and the
label counts confirmed experiences, so it never reads 0% beside a
confirmed draft. All indicators read from the single interview
state in `src/hooks/useInterview.ts`.

## Stack

- Vite, React 18, TypeScript
- Tailwind CSS 3 with the Resume Feedback Platform design tokens
  (navy #1e3a5f + white), defined as CSS variables in `src/index.css`
- lucide-react for icons, jsPDF for the mock resume PDF

The stack and tokens match the Resume Feedback Platform frontend on
purpose, so components can move into it later without a re-skin.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:8080.

Port 8080 is deliberate: it matches the Resume Feedback Platform
production API CORS allowlist, so a real API client can be wired in
later without configuration changes.

## Build

```bash
npm run build
npm run preview
```

## Real API mode (v7)

Before sign-in, Real mode renders a login-only layout: brand, mode
toggle, and language toggle stay, but the sidebar, bottom
navigation, breadcrumb, and profile card are hidden, so no app
route is visible while unauthenticated. Signing in lands on
Interviews. Demo mode and signed-in Real mode keep the full shell.

Contract source, read 2026-12-26, never invented: the real frontend
services in `helenapedro/ui_ai-powered-resume-feedback-platform`
(`src/services/auth.ts`, `career-profile.ts`, `api-client.ts`,
`session.ts`, `api-config.ts`, `src/types/index.ts`) and the backend
`CareerProfileController` plus generation DTOs in
`helenapedro/resume-feedback-platform`. Base URL defaults to
`https://resumefeedback-api.hmpedro.com` and can be overridden with
`VITE_API_BASE_URL` (see `.env.example`; no secrets in it). Port
8080 matters: the production CORS allowlist includes
`http://localhost:8080`.

Endpoints used, all under `/api`:

- `POST /auth/login`, `POST /auth/register` with email and
  password, returning `{ accessToken }`. The token is kept in
  localStorage and sent as a Bearer header, like the real
  frontend. Google sign-in does not work on localhost, so Real
  mode is email only.
- `GET /career-profile` for confirmed experiences.
- `POST /career-profile/sessions` (returns the in-progress
  session when one exists), `GET /career-profile/sessions/{id}`,
  `POST /career-profile/sessions/{id}/messages` with
  `expectedSessionVersion` and an `idempotencyKey`,
  `POST /career-profile/sessions/{id}/confirmations` with
  ACCEPT, EDIT (with `editedFacts`), or REJECT,
  `POST /career-profile/sessions/{id}/cancel`.
- `PATCH` and `DELETE /career-profile/experiences/{originProposalId}`.
- `POST /career-profile/sessions/{id}/audio/transcribe`
  (multipart) and `.../audio/synthesize` (returns audio bytes).
  Listen falls back to the browser voice if synthesis fails, and
  says so.
- `POST /career-profile/resume` with the UI language starts the
  backend generation job (202); `GET
  /career-profile/resume/generations/{jobId}` is polled until DONE
  or FAILED, then the UI links to My Resumes on
  feedback.hmpedro.com. The sheet on the Resumes page stays a
  local preview; the real PDF is generated by the backend.

What is still mock or local in Real mode, and why:

- Quick Build paste import: no paste-text endpoint exists, so it
  is Demo only and the UI says so. Resume import exists as
  `POST /career-profile/imports` but needs a resume already in My
  Resumes; there is no resume picker here yet.
- Education, training, languages, and skills sections: the
  backend profile is Work only (five facts), so these stay local.
- Professional Summary: composed locally from confirmed facts,
  editable locally, not persisted. The backend generation does
  not take a summary yet.
- Candidate name and tagline: no profile endpoint carries them,
  so they stay local and the sheet may show the placeholder name.
- Gap offers and coaching follow-ups in the interview: the real
  agent decides its own follow-ups server-side. Gap cards on the
  Resumes page still run locally over confirmed facts, and their
  answers save through the experience PATCH endpoint.
- Metrics panel: session-scale prototype instrument in both modes.

Testing Real mode yourself: run `npm run dev`, open
http://localhost:8080, switch the top bar to Real API, and sign in
with a fresh test account (create one from the login screen if
needed). Never use a personal account: everything confirmed is
saved to that account's real profile, and Generate puts a real
resume in its My Resumes.

## Where the mocks still plug in

Quick Build parsing lives in `src/services/resumeParser.ts` and
`src/services/narrativeParser.ts` and is a heuristic mock with
honest limits. In the real platform, extraction is model-based in
the backend. Gap detection lives in `src/services/gaps.ts`; in the
real platform that decision logic belongs to the Java backend,
with the model proposing and the backend deciding which gaps earn
a Guided offer. Responsibilities coaching lives in
`src/services/coaching.ts`; in the real platform it belongs in the
career-agent prompt and decision logic, with an eval proving that
follow-ups and rewrites never fabricate facts or metrics. The
local PDF in `src/services/resumePdf.ts` is a preview download;
the real PDF comes from the backend generation job above.

Demo interview flow sits behind the `InterviewService` interface
in `src/services/interviewService.ts`. Real mode is a parallel
hook, `src/hooks/useRealInterview.ts`, returning the same
`InterviewState` shape so pages render unchanged; the API client
is `src/services/apiClient.ts` with DTOs in
`src/services/apiTypes.ts` and mapping in
`src/services/realMapping.ts`. The Java backend remains the owner
of identity, persistence, and confirmation.
