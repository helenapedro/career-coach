import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { installFakeApi } from "./fakeApi";
import {
  byId,
  click,
  enterText,
  field,
  goTo,
  openApp,
  signIn,
  visibleText,
} from "./appDriver";

type Client = typeof import("../services/apiClient");

const DRAFT = "alpha pasted resume";
let api: ReturnType<typeof installFakeApi>;
/** A second copy of the API client: own memory, same localStorage. */
let otherTab: Client;

const signInElsewhere = (name: string) =>
  otherTab.authApi.login({
    email: `${name}@example.com`,
    password: api.password,
  });
/** Browsers tell the other tabs about a storage change a bit later. */
const deliverStorageEvent = () =>
  window.dispatchEvent(new StorageEvent("storage"));

beforeEach(async () => {
  localStorage.clear();
  api = installFakeApi();
  openApp();
  await click("mode-real");
  await signIn("alpha");
  await enterText(byId("quick-text"), DRAFT);
  vi.resetModules();
  otherTab = await import("../services/apiClient");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("never acts as B while this tab still shows A", async () => {
  await goTo("profile");
  await signInElsewhere("beta");
  await enterText(byId("profile-entry-new-skills"), "typed by A");
  await click("profile-entry-add-skills");
  await waitFor(() =>
    expect(api.calls.some((c) => c.path === "/career-profile/sections")).toBe(true),
  );
  const added = api.calls.find((c) => c.path === "/career-profile/sections");
  expect(added?.email).toBe("alpha@example.com");
});

it("follows a different account signed in elsewhere, without A's data", async () => {
  await signInElsewhere("beta");
  deliverStorageEvent();
  await waitFor(() => expect(visibleText()).toContain("beta skill"));
  expect(field("quick-text").value).toBe("");
  expect(visibleText()).not.toMatch(/alpha/i);
});

it("signs out and forgets A when A signs out elsewhere", async () => {
  otherTab.authApi.logout();
  deliverStorageEvent();
  await screen.findByTestId("login-email");
  expect(screen.queryByText(/Your session expired/)).toBeNull();
  await signIn("alpha");
  expect(field("quick-text").value).toBe("");
});

it("keeps A's work when the session expires and A returns elsewhere", async () => {
  api.expireCurrentToken();
  await expect(otherTab.careerApi.getProfile()).rejects.toThrow();
  deliverStorageEvent();
  await screen.findByText(/Your session expired/);
  await signInElsewhere("alpha");
  deliverStorageEvent();
  await waitFor(() => expect(field("quick-text").value).toBe(DRAFT));
});

it("does not sign B out elsewhere when A's old token is refused", async () => {
  await goTo("profile");
  api.expireCurrentToken();
  await signInElsewhere("beta");
  const betaToken = localStorage.getItem("career-coach-token");
  await enterText(byId("profile-entry-new-skills"), "typed by A");
  await click("profile-entry-add-skills");
  await screen.findByText(/Your session expired/);
  expect(localStorage.getItem("career-coach-token")).toBe(betaToken);
});

it("catches up on focus if the storage event was missed", async () => {
  await signInElsewhere("beta");
  window.dispatchEvent(new Event("focus"));
  await waitFor(() => expect(visibleText()).toContain("beta skill"));
  expect(visibleText()).not.toMatch(/alpha/i);
});
