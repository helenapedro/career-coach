import type {
  ApiErrorBody,
  AuthCredentials,
  AuthResponse,
  CareerConfirmationDecision,
  CareerConfirmationResponse,
  CareerExperienceResponse,
  CareerProfileResponse,
  CareerSessionDetailResponse,
  CareerSessionResponse,
  CareerTextImportConfirmationResponse,
  CareerTextImportExperience,
  CareerSectionEntryResponse,
  CareerTextImportResponse,
  CareerTextImportSections,
  CareerTranscribeAudioResponse,
  CareerTurnResponse,
  ResumeGenerationResponse,
} from "./apiTypes";

/**
 * Real API client for the production Resume Feedback Platform,
 * mirroring how the real frontend calls it (src/services/api-client.ts,
 * auth.ts, career-profile.ts in ui_ai-powered-resume-feedback-platform):
 * Bearer token from localStorage, JSON bodies, multipart for audio,
 * binary fetch for synthesized speech.
 */

// No API host is committed: Real mode reads the base URL from the
// local .env (see .env.example). Unset means same-origin relative
// calls, which fail visibly until .env is configured.
const rawBase =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";
export const API_BASE_URL = rawBase.replace(/\/+$/, "").replace(/\/api$/, "");

const TOKEN_KEY = "career-coach-token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Network failure, CORS block, or API unreachable. Status 0. */
export class NetworkError extends ApiError {
  constructor() {
    super(0, "NETWORK_ERROR", "Could not reach the API");
    this.name = "NetworkError";
  }
}

let onUnauthorized: (() => void) | null = null;

/** App registers this so a 401 anywhere returns to the login screen. */
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

/** sentToken is what the failed call carried, or null. */
async function parseError(
  response: Response,
  sentToken: string | null,
): Promise<ApiError> {
  const body = (await response
    .json()
    .catch(() => null)) as ApiErrorBody | null;
  // A late refusal of an older token says nothing about the account
  // signed in now.
  if (response.status === 401 && sentToken === tokenStore.get()) {
    tokenStore.clear();
    onUnauthorized?.();
  }
  return new ApiError(
    response.status,
    body?.code ?? "UNKNOWN_ERROR",
    body?.message ?? `Request failed with status ${response.status}`,
    body?.details?.fieldErrors,
  );
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = tokenStore.get();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new NetworkError();
  }
  if (!response.ok) throw await parseError(response, token);
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

const post = <T>(endpoint: string, data?: unknown) =>
  request<T>(endpoint, {
    method: "POST",
    body: data instanceof FormData ? data : JSON.stringify(data),
  });

export const authApi = {
  async login(credentials: AuthCredentials): Promise<AuthResponse> {
    tokenStore.clear();
    const response = await post<AuthResponse>("/auth/login", credentials);
    if (response.accessToken) tokenStore.set(response.accessToken);
    return response;
  },
  async register(credentials: AuthCredentials): Promise<AuthResponse> {
    tokenStore.clear();
    const response = await post<AuthResponse>("/auth/register", credentials);
    if (response.accessToken) tokenStore.set(response.accessToken);
    return response;
  },
  logout(): void {
    tokenStore.clear();
  },
};

/** Email claim from the JWT, for the mode badge. Display only. */
export function emailFromToken(token: string | null): string | null {
  const payloadPart = token?.split(".")[1];
  if (!payloadPart) return null;
  try {
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      Math.ceil(normalized.length / 4) * 4,
      "=",
    );
    const payload = JSON.parse(atob(padded)) as { email?: string };
    return payload.email ?? null;
  } catch {
    return null;
  }
}

export const careerApi = {
  getProfile: () => request<CareerProfileResponse>("/career-profile"),

  /**
   * Quick Build paste import. The idempotency key is stable per
   * paste attempt, so a retry after a timeout or a 409 in-progress
   * response replays the same import instead of creating a second.
   */
  importText: (text: string, language: string, idempotencyKey: string) =>
    post<CareerTextImportResponse>("/career-profile/import/text", {
      text,
      language,
      idempotencyKey,
    }),

  confirmTextImport: (
    importId: string,
    experiences: CareerTextImportExperience[],
    sections: CareerTextImportSections,
  ) =>
    post<CareerTextImportConfirmationResponse>(
      `/career-profile/import/text/${importId}/confirmations`,
      { experiences, sections },
    ),

  createSession: () =>
    post<CareerSessionResponse>("/career-profile/sessions"),

  getSession: (sessionId: string) =>
    request<CareerSessionDetailResponse>(
      `/career-profile/sessions/${sessionId}`,
    ),

  /** Resending the same answer must reuse its idempotency key. */
  submitTurn: (
    sessionId: string,
    message: string,
    expectedSessionVersion: number,
    idempotencyKey: string,
  ) =>
    post<CareerTurnResponse>(`/career-profile/sessions/${sessionId}/messages`, {
      message,
      expectedSessionVersion,
      idempotencyKey,
    }),

  confirmProposal: (
    sessionId: string,
    proposalId: string,
    decision: CareerConfirmationDecision,
    expectedSessionVersion: number,
    editedFacts?: Record<string, string>,
  ) =>
    post<CareerConfirmationResponse>(
      `/career-profile/sessions/${sessionId}/confirmations`,
      { proposalId, decision, expectedSessionVersion, editedFacts },
    ),

  cancelSession: (sessionId: string, expectedSessionVersion: number) =>
    post<CareerSessionResponse>(`/career-profile/sessions/${sessionId}/cancel`, {
      expectedSessionVersion,
    }),

  updateExperience: (
    originProposalId: string,
    facts: Record<string, string>,
  ) =>
    request<CareerExperienceResponse>(
      `/career-profile/experiences/${originProposalId}`,
      { method: "PATCH", body: JSON.stringify({ facts }) },
    ),

  deleteExperience: (originProposalId: string) =>
    request<void>(`/career-profile/experiences/${originProposalId}`, {
      method: "DELETE",
    }),

  /** Adds one section entry typed on the profile page. */
  createSectionEntry: (section: string, entry: string) =>
    post<CareerSectionEntryResponse>("/career-profile/sections", {
      section,
      entry,
    }),

  updateSectionEntry: (originProposalId: string, entry: string) =>
    request<CareerSectionEntryResponse>(
      `/career-profile/sections/${originProposalId}`,
      { method: "PATCH", body: JSON.stringify({ entry }) },
    ),

  deleteSectionEntry: (originProposalId: string) =>
    request<void>(`/career-profile/sections/${originProposalId}`, {
      method: "DELETE",
    }),

  transcribeAudio: (sessionId: string, audio: Blob, filename: string) => {
    const formData = new FormData();
    formData.append("audio", audio, filename);
    return post<CareerTranscribeAudioResponse>(
      `/career-profile/sessions/${sessionId}/audio/transcribe`,
      formData,
    );
  },

  /** Binary audio response, so it cannot go through the JSON client. */
  async synthesizeAudio(sessionId: string, text: string): Promise<Blob> {
    const token = tokenStore.get();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    let response: Response;
    try {
      response = await fetch(
        `${API_BASE_URL}/api/career-profile/sessions/${sessionId}/audio/synthesize`,
        { method: "POST", headers, body: JSON.stringify({ text }) },
      );
    } catch {
      throw new NetworkError();
    }
    if (!response.ok) throw await parseError(response, token);
    return response.blob();
  },

  generateResume: (language: string) =>
    post<ResumeGenerationResponse>("/career-profile/resume", { language }),

  getGenerationJob: (jobId: string) =>
    request<ResumeGenerationResponse>(
      `/career-profile/resume/generations/${jobId}`,
    ),
};
