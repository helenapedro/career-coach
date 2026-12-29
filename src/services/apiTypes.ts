/**
 * DTOs for the production Resume Feedback Platform API, copied from
 * the real frontend types (ui_ai-powered-resume-feedback-platform,
 * src/types/index.ts) and the backend controller
 * (resume-feedback-platform, CareerProfileController). Do not invent
 * fields here; if the contract changes, re-read those repos.
 */

export interface AuthResponse {
  accessToken: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export type CareerSessionStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "AWAITING_CONFIRMATION"
  | "COMPLETED"
  | "CANCELLED";

export type CareerMessageRole = "USER" | "AGENT";

export type CareerMessageResponseType = "MESSAGE" | "FOLLOW_UP" | "PROPOSAL";

export type CareerProposalStatus =
  | "PENDING"
  | "ACCEPTED"
  | "EDITED"
  | "REJECTED";

export type CareerConfirmationDecision = "ACCEPT" | "EDIT" | "REJECT";

export interface CareerSessionResponse {
  sessionId: string;
  profileId: string;
  status: CareerSessionStatus;
  sessionVersion: number;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface CareerMessageResponse {
  messageId: string;
  sequence: number;
  role: CareerMessageRole;
  responseType: CareerMessageResponseType;
  content: string;
  correlationId: string | null;
  createdAt: string;
}

export interface CareerProposalResponse {
  proposalId: string;
  category: string;
  facts: Record<string, string>;
  confirmationStatus: CareerProposalStatus;
}

export interface CareerSessionDetailResponse {
  sessionId: string;
  profileId: string;
  status: CareerSessionStatus;
  sessionVersion: number;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  messages: CareerMessageResponse[];
  pendingProposal: CareerProposalResponse | null;
  facts: Record<string, string>;
  language: string | null;
}

export interface CareerTurnResponse {
  sessionId: string;
  sessionVersion: number;
  status: CareerSessionStatus;
  type: CareerMessageResponseType;
  assistantMessage: string;
  requiresConfirmation: boolean;
  proposal: CareerProposalResponse | null;
  language: string | null;
}

export interface CareerTranscribeAudioResponse {
  transcript: string;
  language: string | null;
}

export interface CareerConfirmationResponse {
  proposalId: string;
  proposalStatus: CareerProposalStatus;
  sessionStatus: CareerSessionStatus;
  sessionVersion: number;
  confirmedFacts: number;
}

export interface CareerProfileItemResponse {
  itemId: string;
  category: string;
  fieldKey: string;
  factValue: string;
  confirmationStatus: "CONFIRMED";
  originProposalId: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface CareerProfileResponse {
  profileId: string;
  status: "ACTIVE";
  /** Account name, stored from Google sign-in; null when unknown. */
  displayName: string | null;
  items: CareerProfileItemResponse[];
}

/** One work experience as extracted by the text import endpoint. */
export interface CareerTextImportExperience {
  employer: string | null;
  job_title: string | null;
  start_date: string | null;
  end_date: string | null;
  responsibilities: string | null;
}

/** The four profile sections as entry lines, empty when unstated. */
export interface CareerTextImportSections {
  education: string[];
  training: string[];
  languages: string[];
  skills: string[];
}

export interface CareerTextImportResponse {
  importId: string;
  status: "PENDING_REVIEW" | "CONFIRMED";
  language: "en" | "pt" | null;
  experiences: CareerTextImportExperience[];
  sections: CareerTextImportSections;
  /** False when the idempotency key replayed an earlier import. */
  created: boolean;
}

export interface CareerTextImportConfirmationResponse {
  importId: string;
  status: "CONFIRMED";
  confirmedExperiences: number;
  skippedDuplicates: number;
  confirmedFacts: number;
  originProposalIds: string[];
  confirmedSections: number;
  skippedSectionDuplicates: number;
  sectionOriginProposalIds: string[];
  replayed: boolean;
}

/** One confirmed section entry after a create or edit. */
export interface CareerSectionEntryResponse {
  originProposalId: string;
  section: "education" | "training" | "languages" | "skills";
  category: string;
  entry: string;
  item: CareerProfileItemResponse;
}

export interface CareerExperienceResponse {
  originProposalId: string;
  items: CareerProfileItemResponse[];
}

export type ResumeGenerationStatus =
  | "PENDING"
  | "PROCESSING"
  | "DONE"
  | "FAILED";

export interface ResumeGenerationResponse {
  jobId: string;
  status: ResumeGenerationStatus;
  resumeId: string | null;
  resumeVersionId: string | null;
  errorCode: string | null;
  errorDetail: string | null;
  createdAt: string;
  finishedAt: string | null;
}

/** Backend error body, from the real frontend api-errors module. */
export interface ApiErrorBody {
  code: string;
  message: string;
  status: number;
  path?: string;
  traceId?: string;
  details?: { fieldErrors?: Record<string, string> };
}
