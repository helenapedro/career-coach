import { vi } from "vitest";

/**
 * In-memory stand-in for resume-api, with separate data per account.
 * It replaces fetch completely, so tests never reach a real backend.
 */

interface FakeItem {
  itemId: string;
  category: string;
  fieldKey: string;
  factValue: string;
  confirmationStatus: "CONFIRMED";
  originProposalId: string;
  createdAt: string;
  updatedAt: null;
}

interface FakeAccount {
  email: string;
  displayName: string;
  items: FakeItem[];
  sessionVersion: number;
  messages: { role: "USER" | "AGENT"; content: string }[];
  committedKeys: Set<string>;
}

export interface FakeCall {
  method: string;
  path: string;
  /** Account whose token the request carried, or null. */
  email: string | null;
  body: Record<string, unknown>;
}

const AT = "2026-01-15T10:00:00Z";
const PASSWORD = "correct-password";

const item = (
  category: string,
  fieldKey: string,
  factValue: string,
  originProposalId: string,
): FakeItem => ({
  itemId: `${originProposalId}-${fieldKey}`,
  category,
  fieldKey,
  factValue,
  confirmationStatus: "CONFIRMED",
  originProposalId,
  createdAt: AT,
  updatedAt: null,
});

function account(name: string): FakeAccount {
  return {
    email: `${name}@example.com`,
    displayName: `${name} server name`,
    items: [
      item("WORK_EXPERIENCE", "employer", `${name} employer`, `${name}-job`),
      item("WORK_EXPERIENCE", "job_title", `${name} title`, `${name}-job`),
      item("SKILL", "entry", `${name} skill`, `${name}-skill`),
    ],
    sessionVersion: 0,
    messages: [],
    committedKeys: new Set(),
  };
}

const json = (status: number, body: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status });

const failure = (status: number, code: string) =>
  json(status, { status, code, message: `${code} from fake API` });

export function installFakeApi() {
  const accounts = [account("alpha"), account("beta")];
  const calls: FakeCall[] = [];
  const expired = new Set<string>();
  /** Queued outcomes for interview turns; empty means success. */
  const turnOutcomes: ("agentDown" | "lostResponse")[] = [];
  const state = { importInProgress: false, refuseExperienceWrites: false };
  let tokenCount = 0;

  const issueToken = (email: string) =>
    `h.${btoa(JSON.stringify({ email, n: ++tokenCount }))}.s`;

  const handle = async (url: string, init: RequestInit = {}) => {
    const path = new URL(url).pathname.replace(/^\/api/, "");
    const method = init.method ?? "GET";
    const headers = (init.headers ?? {}) as Record<string, string>;
    const token = headers.Authorization?.replace("Bearer ", "") ?? null;
    const email = token
      ? (JSON.parse(atob(token.split(".")[1])) as { email: string }).email
      : null;
    const body =
      typeof init.body === "string"
        ? (JSON.parse(init.body) as Record<string, unknown>)
        : {};
    calls.push({ method, path, email, body });

    if (path === "/auth/login") {
      const known = accounts.some((a) => a.email === body.email);
      return known && body.password === PASSWORD
        ? json(200, { accessToken: issueToken(String(body.email)) })
        : failure(401, "UNAUTHORIZED");
    }

    const user = accounts.find((a) => a.email === email);
    if (!user || !token || expired.has(token))
      return failure(401, "UNAUTHORIZED");

    const session = () => ({
      sessionId: `${user.email}-session`,
      profileId: `${user.email}-profile`,
      status: "IN_PROGRESS",
      sessionVersion: user.sessionVersion,
      createdAt: AT,
      updatedAt: AT,
      expiresAt: AT,
    });

    const route = `${method} ${path}`;
    if (route === "GET /career-profile")
      return json(200, {
        profileId: `${user.email}-profile`,
        status: "ACTIVE",
        displayName: user.displayName,
        items: user.items,
      });
    if (route === "POST /career-profile/sessions") return json(200, session());
    if (path.endsWith("/messages")) {
      const outcome = turnOutcomes.shift();
      if (outcome === "agentDown") return failure(502, "AGENT_UNAVAILABLE");
      const key = String(body.idempotencyKey);
      if (!user.committedKeys.has(key)) {
        if (body.expectedSessionVersion !== user.sessionVersion)
          return failure(409, "SESSION_VERSION_CONFLICT");
        user.committedKeys.add(key);
        user.sessionVersion++;
        user.messages.push(
          { role: "USER", content: String(body.message) },
          { role: "AGENT", content: `${user.email} reply` },
        );
      }
      if (outcome === "lostResponse") throw new TypeError("connection lost");
      return json(200, session());
    }
    if (method === "GET" && path.startsWith("/career-profile/sessions/"))
      return json(200, {
        ...session(),
        messages: user.messages.map((message, index) => ({
          ...message,
          messageId: String(index),
          sequence: index,
          responseType: "MESSAGE",
          correlationId: null,
          createdAt: AT,
        })),
        pendingProposal: null,
        facts: {},
        language: null,
      });
    if (route === "POST /career-profile/sections") {
      const origin = `${user.email}-added-${user.items.length}`;
      user.items.push(item("SKILL", "entry", String(body.entry), origin));
      return json(200, {});
    }
    if (method === "DELETE" && path.startsWith("/career-profile/sections/")) {
      const origin = path.split("/").pop();
      user.items = user.items.filter((i) => i.originProposalId !== origin);
      return json(204, undefined);
    }
    if (path.startsWith("/career-profile/experiences/")) {
      if (state.refuseExperienceWrites) return failure(500, "INTERNAL_ERROR");
      const origin = String(path.split("/").pop());
      if (method === "DELETE") {
        user.items = user.items.filter((i) => i.originProposalId !== origin);
        return json(204, undefined);
      }
      for (const [key, value] of Object.entries(
        body.facts as Record<string, string>,
      )) {
        const saved = user.items.find(
          (i) => i.originProposalId === origin && i.fieldKey === key,
        );
        if (saved) saved.factValue = value;
        else user.items.push(item("WORK_EXPERIENCE", key, value, origin));
      }
      return json(200, {});
    }
    if (route === "POST /career-profile/import/text" && state.importInProgress)
      return failure(409, "TEXT_IMPORT_IN_PROGRESS");
    if (path.startsWith("/career-profile/resume"))
      return json(200, { jobId: "job", status: "PENDING", errorDetail: null });
    throw new Error(`Fake API has no route for ${route}`);
  };

  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, init?: RequestInit) => handle(url, init)),
  );

  return {
    calls,
    turnOutcomes,
    state,
    password: PASSWORD,
    /** Adds a confirmed job to an account, after its other items. */
    addJob: (name: string, title: string, employer: string) => {
      const user = accounts.find((a) => a.email === `${name}@example.com`)!;
      const origin = `${name}-${title}`;
      user.items.push(
        item("WORK_EXPERIENCE", "employer", employer, origin),
        item("WORK_EXPERIENCE", "job_title", title, origin),
      );
    },
    turns: () => calls.filter((call) => call.path.endsWith("/messages")),
    /** Makes the server refuse the token the app holds right now. */
    expireCurrentToken: () => {
      for (const value of Object.values({ ...localStorage }))
        if (String(value).startsWith("h.")) expired.add(String(value));
    },
  };
}
