// English UI copy. Keys are shared with pt.ts; coach messages are stored
// as keys so the conversation re-renders on language switch.
export const en = {
  "app.name": "Career Coach",
  "nav.workspace": "Workspace",
  "nav.profile": "Career Profile",
  "nav.interviews": "Build profile",
  "nav.resumes": "Resumes",
  "user.workspace": "Personal workspace",
  "profile.completion": "Profile completion",
  "profile.factsCollected": "{collected} of 5 facts collected",
  "interviews.eyebrow": "Guided interview",
  "interviews.title": "Build your career profile",
  "interviews.subtitle":
    "Talk through your experience, one question at a time.",
  "chat.subtitle": "Work experience interview",
  "chat.factsPill": "{collected}/5 facts collected",
  "chat.bannerTitle": "Let's start with your most recent role",
  "chat.bannerBody":
    "Speak or type your answers. You'll review the full experience before it's added to your profile.",
  "chat.sessionStarted": "Session started",
  "chat.listen": "Listen",
  "chat.you": "You",
  "chat.placeholder": "Type your answer or use the mic...",
  "chat.send": "Send",
  "chat.enterToSend": "Enter to send",
  "chat.demoVoice": "Demo voice",
  "chat.prototypeNote": "Prototype - Changes stay in this session.",
  "chat.typing": "Career Coach is typing",
  "chat.attach": "Attach (not available in this prototype)",
  "chat.micUnsupported": "Voice input is not supported in this browser",
  "chat.micStart": "Dictate your answer",
  "chat.micListening": "Listening, speak now",
  "question.employer":
    "Which company or organization was your most recent role with?",
  "question.jobTitle": "What was your job title?",
  "question.startDate":
    "When did you start in that role? A month and year is enough, for example March 2022.",
  "question.endDate":
    "When did that role end? If it is your current role, just say present.",
  "question.responsibilities":
    "What were your main responsibilities in that role? One or two sentences is fine, we will shape them into bullet points together.",
  "proposal.intro":
    "Here is the experience I captured. Review it carefully, nothing is added to your profile until you confirm.",
  "proposal.updated": "Updated. Here is the revised experience.",
  "proposal.title": "Proposed experience",
  "proposal.confirm": "Confirm and add to profile",
  "proposal.edit": "Edit a fact",
  "proposal.editPrompt": "Which fact would you like to change?",
  "proposal.startOver": "Start over",
  "confirmed.message":
    "Confirmed. This experience is now part of your career profile. You can review it in Career Profile, and when you are ready, build your résumé from it in Resumes.",
  "confirmed.viewProfile": "View career profile",
  "confirmed.viewResumes": "Go to Resumes",
  "panel.title": "Career profile",
  "panel.subtitle": "Current work experience",
  "panel.confirmedCount": "{confirmed} of 5 confirmed by you",
  "panel.notCollected": "Not yet collected",
  "panel.pending": "Pending confirmation",
  "panel.confirmed": "Confirmed",
  "fact.employer": "Employer",
  "fact.jobTitle": "Job title",
  "fact.startDate": "Start date",
  "fact.endDate": "End date",
  "fact.responsibilities": "Responsibilities",
  "evidence.title": "Recently added evidence",
  "evidence.empty": "Confirmed interview evidence will appear here.",
  "evidence.added": "Added from your interview",
  "control.title": "You're in control",
  "control.body":
    "Nothing is added to your profile until you review and confirm it.",
  "profile.eyebrow": "Your workspace",
  "profile.title": "Career Profile",
  "profile.subtitle":
    "Your confirmed evidence, organized by section. Review, correct, or remove anything here.",
  "profile.backToInterview": "Back to interview",
  "resumes.eyebrow": "Your workspace",
  "resumes.title": "Resumes",
  "resumes.subtitle":
    "Your resume document, generated from the evidence in your profile.",
  "resumes.cardTitle": "Your resume starts with your profile",
  "resumes.cardBody":
    "Add at least one experience, or an education, training, languages, or skills entry, then generate your resume here from your confirmed details.",
  "resumes.viewProfile": "View career profile",
  "question.employerNext":
    "Let's add another role. Which company or organization was it with?",
  "confirmed.addAnother": "Add another experience",
  "profile.confirmedExperiencesOne": "{count} experience confirmed",
  "profile.confirmedExperiencesMany": "{count} experiences confirmed",
  "resumes.readyTitle": "Your resume is ready to generate",
  "resumes.includedCount": "Confirmed experiences included: {count}",
  "resumes.includedSections": "Section entries included: {count}",
  "resumes.generate": "Generate resume",
  "resumes.successTitle": "Your resume was generated",
  "resumes.successBody":
    "The PDF download should have started. You can download it again or regenerate it after confirming more experience.",
  "resumes.downloadAgain": "Download again",
  "resumes.regenerate": "Regenerate",
  "resumes.prototypeNote":
    "Prototype note: this PDF is generated in your browser from your confirmed profile. Nothing is uploaded.",
  "resumes.pdfExperience": "Professional Experience",
  "resumes.pdfFooter": "Generated with the Career Coach prototype",
  "resumes.fileName": "Alex-Morgan-Resume.pdf",

  "date.invalidStart":
    "I could not read that start date, so I have not saved it. A month and year works, for example March 2022 or 03/2022. When did you start?",
  "date.invalidEnd":
    "I could not read that end date, so I have not saved it. A month and year works, for example June 2024, or present if it is your current role. When did it end?",
  "date.order":
    "That date does not fit with the other one, so I have not saved it. The end date cannot come before the start date. Could you check it?",
  "date.choice":
    "I still cannot read \"{value}\" as a date. You can keep it exactly as written, or type it again, for example March 2022.",
  "date.useAsWritten": "Use as written",
  "date.typeAgain": "Type it again",
  "work.tabsLabel": "Jobs",
  "work.previous": "Previous job",
  "work.next": "Next job",
  "work.showAll": "Show all",
  "work.showingAll": "Showing all {total} jobs",
  "work.position": "{label}, {position} of {total}",
  "work.untitled": "Job {position}",
  "work.unsavedTitle": "Save your changes?",
  "work.unsavedBody": "You have an unsaved change in: {label}.",
  "work.discard": "Discard changes",
  "work.keepEditing": "Keep editing",
  "profile.sectionWork": "Work experience",
  "profile.sectionWorkBody":
    "Confirmed facts from your interviews. This is your evidence base, your resume is generated from it.",
  "profile.confirmedInInterview": "Confirmed in your interview · {date}",
  "profile.editFact": "Edit",
  "profile.save": "Save",
  "profile.cancel": "Cancel",
  "profile.dateError":
    "That date could not be read. Use a month and year, for example March 2022, or present for an end date.",
  "profile.deleteExperience": "Delete experience",
  "profile.deleteTitle": "Delete this experience?",
  "profile.deleteBody":
    "{label} and its confirmed facts will be removed from your profile. This cannot be undone in this prototype.",
  "profile.deleteConfirm": "Delete",
  "profile.guidanceTitle": "Your profile so far",
  "profile.guidanceNone":
    "No experience confirmed yet. Complete the interview and confirm your most recent role to start your evidence base.",
  "profile.guidanceSome":
    "Your evidence base is growing. Add earlier roles to make your resume stronger, each one is confirmed by you before it counts.",
  "profile.goToInterview": "Go to the interview",
  "activity.title": "Recent activity",
  "activity.empty": "Confirmations, edits, and downloads will appear here.",
  "activity.confirmed": "Experience confirmed: {label}",
  "activity.edited": "{fact} updated: {label}",
  "activity.deleted": "Experience deleted: {label}",
  "activity.generated": "Resume PDF downloaded",
  "resumes.downloadPdf": "Download PDF",
  "resumes.stale":
    "Your profile changed after your last download, so that file may be out of date. Download again to get the current version.",
  "resumes.previewNote":
    "Live preview from your confirmed profile. Edit your profile and this document updates.",
  "coaching.scope":
    "You said \"{value}\". To make your talent visible, tell me more: what exactly did you do, build, find, or deliver?",
  "coaching.tools":
    "What tools or methods did you use, and was there a measurable result, a team size, or a scale you can share? Approximate is fine, and skipping is fine too.",
  "coaching.skip": "Skip",
  "panel.coaching": "Coaching",
  "proposal.youSaid": "You said",
  "proposal.proposedBullets": "Proposed bullets",
  "proposal.coachingNote":
    "I only used your words. You confirm the final wording before anything is saved.",
  "resumes.summaryHeading": "Professional Summary",
  "resumes.editSummary": "Edit summary",
  "resumes.regenerateSummary": "Regenerate summary",
  "resumes.summaryNote":
    "Composed only from your confirmed facts. Edit it, or regenerate it after confirming more experience.",

  "depth.label": "Build depth",
  "depth.quick": "Quick Build",
  "depth.guided": "Guided Build",
  "depth.quickHint": "Paste what you have, see a draft first.",
  "depth.guidedHint": "Answer questions with the coach.",
  "quick.title": "Start with what you already have",
  "quick.body":
    "Paste your current resume text and we will turn it into a draft you can review. No interrogation: we understand first, and only ask where an important gap shows.",
  "quick.placeholder": "Paste your resume text here...",
  "quick.sample": "Use a sample resume",
  "quick.build": "Build my draft",
  "quick.found": "{count} experience(s) found. Review them, then confirm once.",
  "quick.confirm": "Confirm and see my draft",
  "quick.editText": "Edit text",
  "quick.fallbackTitle": "We could not read roles from that text",
  "quick.fallbackBody":
    "No problem. Tell us the job title and employer, and we will keep your text as the responsibilities. Dates can come later.",
  "quick.addMore":
    "You already have a draft. Paste more experience to add it, or strengthen what is there from the Resumes page.",
  "gap.heading": "Strengthen your draft",
  "gap.none":
    "No important gaps found. Your draft is in good shape, download it when you are ready.",
  "gap.thinTitle": "These bullets could say more",
  "gap.thinBody":
    "{label}: a short bullet undersells your work. A couple of questions can make your talent visible.",
  "gap.datesTitle": "Dates missing or unclear",
  "gap.datesBody":
    "{label}: recruiters scan dates first. Add a month and year for this role.",
  "gap.missingTitleTitle": "Job title missing",
  "gap.missingTitleBody":
    "{label}: the title is how recruiters place you. Add it in one answer.",
  "gap.missingEmployerTitle": "Employer missing",
  "gap.missingEmployerBody":
    "{label}: name the company or organization for this role in one answer.",
  "gap.effortOne": "1 question",
  "gap.effortTwo": "2 questions",
  "gap.accept": "Start",
  "gap.dismiss": "Dismiss",
  "gap.markerDates": "Add dates for this role",
  "gap.markerThin": "This could say more",
  "gap.markerTitle": "Add job title",
  "gap.markerEmployer": "Add employer",
  "guided.title": "Guided Build",
  "guided.continue": "Continue",
  "guided.close": "Close",
  "guided.datesStart":
    "When did you start in this role? A month and year is enough, for example March 2022.",
  "guided.datesEnd":
    "When did it end? Say present if it is your current role.",
  "guided.titleQuestion": "What was your job title in this role?",
  "guided.employerQuestion":
    "Which company or organization was this role with?",
  "metrics.title": "Prototype metrics",
  "metrics.note":
    "Session-scale demo of the product metrics: first draft rate, time to first version, and abandonment during the process.",
  "metrics.draftReached": "First draft reached",
  "metrics.yes": "Yes",
  "metrics.no": "Not yet",
  "metrics.timeToDraft": "Time to first draft",
  "metrics.offers": "Guided offers accepted / shown",
  "metrics.dismissed": "Offers dismissed",
  "metrics.questions": "Questions answered",
  "metrics.downloads": "PDF downloads",
  "preview.pending": "Pending confirmation",
  "preview.draftEmpty":
    "Your draft will appear here as you build, before anything is final.",
  "preview.liveNote":
    "Live draft. Dashed blocks are still being collected and solidify when you confirm.",
  "preview.expand": "Expand preview",
  "preview.close": "Close preview",
  "preview.zoomIn": "Zoom in",
  "preview.zoomOut": "Zoom out",
  "interviews.tabChat": "Chat",
  "interviews.tabPreview": "Preview",
  "profile.importedFromResume": "Imported from your resume · {date}",
  "activity.imported": "Experience imported: {label}",

  "user.unnamed": "Your name",
  "preview.yourName": "Your name",
  "section.education": "Education",
  "section.training": "Professional Training",
  "section.languages": "Languages",
  "section.skills": "Skills",
  "profile.sectionEducationBody":
    "Confirmed education evidence from your profile, shown on your resume.",
  "profile.sectionTrainingBody":
    "Confirmed training and certification evidence, shown on your resume.",
  "profile.sectionLanguagesBody":
    "Languages you confirmed, shown on your resume.",
  "profile.sectionSkillsBody":
    "Confirmed skills, shown on your resume as a simple list.",
  "profile.candidateName": "Your name",
  "profile.candidateNameBody":
    "Shown at the top of your resume. Imported from your text when we could read it; correct it here any time.",
  "profile.sectionEditHint": "One entry per line.",
  "quick.reviewTitle": "Review what we understood",
  "quick.reviewBody":
    "Correct anything before confirming. Warnings mark fields we are less sure about; they never block you.",
  "quick.name": "Your name",
  "quick.tagline": "Role or focus line",
  "quick.sectionEducation": "Education",
  "quick.sectionTraining": "Professional training",
  "quick.sectionLanguages": "Languages",
  "quick.sectionSkills": "Skills",
  "quick.sectionHint": "One entry per line.",
  "quick.warnMissingName":
    "We could not read your name from the text. Add it so your resume carries your name, not a placeholder.",
  "quick.warnLongTitle":
    "This job title looks long, like a sentence. We shortened it where we could; check it reads as a title.",
  "quick.warnFragmentEmployer":
    "This employer looks like a sentence fragment, not an organization. Correct it, or clear it and add it later.",
  "quick.warnMissingEmployer":
    "No employer was found for this role. Add it before confirming.",
  "quick.warnMissingDates":
    "No readable dates for this role. Type a month and year for the start and end before confirming.",
  "quick.langBannerPt":
    "This looks like Portuguese. Switch the interface to PT?",
  "quick.langBannerEn":
    "This looks like English. Switch the interface to EN?",
  "quick.langSwitch": "Switch",
  "quick.langDismiss": "Keep as is",
  "gap.checkTitleTitle": "Job title may be a sentence",
  "gap.checkTitleBody":
    "{label}: this title reads like a sentence, not a title. One answer can fix how recruiters place you.",
  "gap.checkEmployerTitle": "Employer may be a fragment",
  "gap.checkEmployerBody":
    "{label}: this employer looks like a sentence fragment. One answer can name the real organization.",
  "guided.checkTitleQuestion":
    "What was your job title in this role, in a few words?",
  "guided.checkEmployerQuestion":
    "Which company or organization was this role with?",
  "mode.label": "Mode",
  "mode.demo": "Demo",
  "mode.real": "Real API",
  "mode.demoBadge": "Demo mode: mock data, nothing is saved",
  "mode.realBadge": "Real API: {email}",
  "mode.logout": "Log out",
  "auth.title": "Sign in to the real API",
  "auth.subtitle":
    "Real mode talks to the production Resume Feedback Platform API. Your confirmed facts are saved to the real career profile.",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.login": "Sign in",
  "auth.register": "Create account",
  "auth.toggleRegister": "No account yet? Create one",
  "auth.toggleLogin": "Already have an account? Sign in",
  "auth.signingIn": "Signing in...",
  "auth.googleNote":
    "Email only here. Google sign-in does not work on localhost.",
  "auth.testAccountNote":
    "Use a fresh test account, never your personal account.",
  "auth.errorInvalid":
    "That email and password did not match an account. Check them and try again.",
  "auth.errorNetwork":
    "Could not reach the API. Check your connection and try again.",
  "auth.errorGeneric": "Sign-in failed. {message}",
  "auth.sessionExpired": "Your session expired. Sign in again to continue.",
  "real.goGuided": "Start the Guided interview",
  "real.loading": "Loading your real profile...",
  "real.errorTitle": "Something went wrong",
  "real.dismiss": "Dismiss",
  "real.voiceFallback":
    "Voice service unavailable, using the browser voice instead.",
  "real.transcribing": "Transcribing...",
  "real.recording": "Recording, tap the mic to stop",
  "chat.realVoice": "Real voice",
  "proposal.reject": "Reject",
  "generation.title": "Generate in My Resumes",
  "generation.body":
    "The backend generates the real PDF from your confirmed profile and puts it in My Resumes, where feedback starts automatically.",
  "generation.start": "Generate resume (real API)",
  "generation.pending": "Generation queued...",
  "generation.processing": "Generating your resume...",
  "generation.done": "Your resume is ready in My Resumes.",
  "generation.open": "Open My Resumes",
  "generation.failed": "Generation failed. {detail}",
  "generation.localNote":
    "The sheet is a local preview. The real PDF is generated by the backend into My Resumes.",
  "error.network":
    "Could not reach the API. Check your connection and try again.",
  "error.unauthorized": "Your session expired. Sign in again to continue.",
  "error.generic": "{message}",
  "quick.warnMissingTitle":
    "No job title was found for this role. Add it before confirming.",
  "quick.warnMissingResponsibilities":
    "No responsibilities were found for this role. Add a sentence or two before confirming.",
  "quick.removeExperience": "Remove this experience",
  "quick.realNote":
    "In Real mode this imports your work experience and your education, training, languages, and skills sections. You review everything before it is saved.",
  "quick.importing": "Reading your text...",
  "quick.confirming": "Saving to your profile...",
  "quick.waitingImport": "Still working on that import, one moment...",
  "quick.tooLong":
    "That text is longer than 30000 characters. Shorten it and try again.",
  "quick.emptyTitle": "No work experience found in that text",
  "quick.emptyBody":
    "We could not find a role to review, so nothing was added. Try pasting your resume text, or build your profile with the Guided interview instead.",
  "quick.doneTitle": "Saved to your profile",
  "quick.doneBody":
    "{count} item(s) saved. They are now part of your career profile and your draft.",
  "quick.doneSkipped":
    "{count} duplicate(s) were already in your profile and were skipped.",
  "quick.doneAlready":
    "This import was already confirmed, so your profile already includes it.",
  "quick.seeDraft": "See my draft",
  "quick.pasteMore": "Paste more experience",
  "quick.errorAgent":
    "The import service could not read that text right now. Try again in a moment.",
  "quick.errorInvalid":
    "That text could not be imported. Check it and try again.",
  "quick.errorNotFound":
    "That import could not be found. Paste your text again to start over.",
  "quick.errorInProgress":
    "That import is still being processed. Wait a moment, then try again.",
  "quick.errorFixFields":
    "Some fields need fixing before this can be saved. They are marked below.",
  "profile.localOnlyNote":
    "In Real mode, a name edit here stays in this session only. It is not saved to your account yet. The sections below are saved to your profile.",
  "quick.foundSectionsOnly":
    "No work experience found, but these sections were. Review them, then confirm once.",
  "quick.addRole": "My text includes a job",
  "activity.entryAdded": "Entry added: {label}",
  "activity.entryEdited": "Entry updated: {label}",
  "activity.entryDeleted": "Entry deleted: {label}",
  "profile.addEntry": "Add entry",
  "profile.deleteEntry": "Delete entry",
  "profile.deleteEntryTitle": "Delete this entry?",
  "profile.deleteEntryBody":
    "\"{label}\" will be removed from your profile. This cannot be undone.",
  "demo.tag": "Demo only",
  "demo.tagHint":
    "Sample feature: it is not saved and Real mode does not have it.",
  "demo.reset": "Reset demo",
  "demo.resetTitle": "Reset the demo?",
  "demo.resetBody":
    "Everything you added in this demo session will be cleared. This cannot be undone.",
  "nav.confirmedCount": "{count} confirmed",
  "chat.voiceReview":
    "Speech is written here for you to check. It is never sent on its own.",
  "chat.sampleAnswer": "Insert sample answer",
  "quick.sampleFirstJob": "Use a first-job sample",
  "quick.clear": "Clear text",
  "quick.undoClear": "Undo clear",
  "quick.toReview": "{count} to review",
  "quick.confirmPart": "Confirm only this",
  "quick.partNote": "You can also confirm one finding at a time.",
  "profile.filterLabel": "Show one section",
  "profile.filterAll": "All",
  "profile.sectionEmpty": "Nothing here yet.",
  "header.role": "Target role",
  "header.email": "Contact email",
  "header.location": "Location",
  "header.note": "These appear on the demo resume. They are not saved.",
  "header.save": "Apply to demo resume",
  "topic.label": "Interview topic",
  "topic.choose": "Choose what to talk about.",
  "topic.askEducation":
    "Which qualification or degree would you like to add? Include the school and the years if you remember them.",
  "topic.askTraining":
    "Which course, training or certificate would you like to add? Include who provided it and the year.",
  "topic.askLanguages":
    "Which languages do you speak, and how well do you speak each one?",
  "topic.askSkills":
    "Which skills would you like to add? For example, tools you use or things you know how to do.",
  "topic.reviewTitle": "Check this before adding it",
  "topic.fieldTitle": "Title",
  "topic.fieldInstitution": "Institution",
  "topic.fieldDates": "Dates",
  "topic.discard": "Discard",
  "topic.saved":
    "Added to your demo profile. You can add another or choose another topic.",
  "preview.confirmedCount": "Live draft: {count} confirmed",
  "preview.editProfile": "Edit profile",
  "preview.openResume": "Open resume",
  "resumes.leftOut": "Left out because they are empty: {sections}.",
  "resumes.workOptional": "You can create a resume without work experience.",
  "options.title": "Resume style",
  "options.note": "These options change the demo resume only.",
  "options.font": "Font",
  "options.sans": "Modern",
  "options.serif": "Classic",
  "options.summary": "Include the summary",
  "options.text": "Download as text",
} as const;

export type TranslationKey = keyof typeof en;
