# Career Coach

Career Coach is a front-end client for building a career profile by
conversation and turning it into a resume. It has three workspaces:

- **Build profile**: build your profile with Quick Build (paste what you
  already have and review a draft) or Guided Build (answer the coach
  one question at a time, by text or voice). A live resume draft sits
  beside the chat and fills in as you confirm facts. Nothing is added
  to your profile until you review and confirm it.
- **Career Profile**: your confirmed evidence, organized by section,
  with a section filter and inline add, edit, and delete.
- **Resumes**: the resume document generated from your profile, with
  a live preview and PDF download. Work experience is not required:
  a profile with only education, training, languages, or skills
  entries (a student, a first-time job seeker) can generate a resume
  from those sections, with the experience section omitted. Only a
  fully empty profile is blocked.

The interface is available in English and Portuguese, switchable from
the top bar. Voice is optional: Listen reads coach messages aloud,
and the mic transcribes your answer into the composer for review.
Transcripts are never sent automatically.

## Modes

The top bar switches between two modes, always badged so mock data is
never confused with real data:

- **Demo** (default): everything runs locally with mock data. No
  login, no backend calls, and confirmed facts stay in the session.
  Demo is also where flows are tried before the API supports them.
  Those carry a "Demo only" label and never appear in Real mode:
  interview topics beyond work experience, confirming Quick Build
  findings one at a time, target role, contact email and location,
  resume font and summary options, and the text download. They show
  the flow, not how well the real agent reads an answer.
- **Real API**: email sign-in against the Resume Feedback Platform
  API. Quick Build paste import, the guided interview, profile,
  voice transcription and synthesis, and resume generation run
  against the real backend, and confirmed facts are saved to your
  career profile. Before sign-in, only the login screen is shown.
  Quick Build imports work experience plus the education, training,
  languages, and skills sections; confirmed section entries are
  saved to the profile, edit and delete per entry on the profile
  page, and render in the resume preview and PDF. A name edited on
  the profile page and the summary still stay local for now.

## Stack

- Vite, React 18, TypeScript
- Tailwind CSS 3, with design tokens defined as CSS variables in
  `src/index.css`
- lucide-react for icons, jsPDF for the in-browser Demo PDF

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:8080.

Port 8080 is deliberate: it matches the Resume Feedback Platform API
CORS allowlist, so Real mode works from localhost without extra
configuration.

## Configuration

Real mode needs the Resume Feedback Platform API base URL. Copy
`.env.example` to `.env` and set your API deployment URL:

```bash
VITE_API_BASE_URL=https://your-api.example.com
```

No secrets belong in `.env`; sign-in happens in the UI and the token
stays in localStorage.

## Build

```bash
npm run build
npm run preview
```

## Test

```bash
npm test
```

Tests run the whole app against an in-memory API (`src/test/fakeApi.ts`)
and never reach a real backend.

Account data belongs inside `Workspace` in `src/App.tsx`, which is
rebuilt when the account changes. When you add a field the client keeps
for an account, also fill it in `leaveTracesAsAlpha` in
`src/test/accountIsolation.test.tsx`, so the two-account test covers it.

## Project structure

```text
src/
  App.tsx            App shell, mode and view routing
  components/        UI components (chat, composer, preview, cards)
  hooks/             Interview state (Demo and Real), auth, speech
  i18n/              English and Portuguese copy
  pages/             Build profile, Career Profile, Resumes
  services/          API client and DTOs, parsing, gaps, summary, PDF
  test/              App tests and the in-memory API
  types.ts           Shared types
```
