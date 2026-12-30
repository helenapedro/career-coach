import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installFakeApi } from "./fakeApi";
import {
  byId,
  click,
  enterText,
  clickButton,
  field,
  goTo,
  openApp,
  readWholeApp,
  replaceText,
  signIn,
  submitLogin,
} from "./appDriver";

/** Every value account A types contains this, so any leak is findable. */
const MARK = "ALPHA-PRIVATE";
let api: ReturnType<typeof installFakeApi>;

beforeEach(() => {
  localStorage.clear();
  api = installFakeApi();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/**
 * Touches each piece of state the client keeps for an account.
 * Adding a new local field? Fill it in here with a MARK value.
 */
async function leaveTracesAsAlpha() {
  await click("depth-guided");
  await enterText(byId("composer-input"), `${MARK} answer`);
  await clickButton("Send");
  await screen.findByText("alpha@example.com reply");

  api.turnOutcomes.push("agentDown");
  await enterText(byId("composer-input"), `${MARK} failed answer`);
  await clickButton("Send");
  await screen.findByTestId("chat-error");

  await goTo("profile");
  await replaceText(byId("profile-name"), `${MARK} name`);
  await click("profile-name-save");
  await enterText(byId("profile-entry-new-skills"), `${MARK} entry`);
  await click("profile-entry-add-skills");
  await waitFor(() =>
    expect(screen.getAllByTestId("profile-entry-edit-skills")).toHaveLength(2),
  );

  await goTo("resumes");
  await clickButton("Edit summary");
  await replaceText(
    screen.getByRole("textbox", { name: "Professional Summary" }),
    `${MARK} summary`,
  );
  await clickButton("Save");
  await click("generate-real");

  await goTo("interviews");
  await click("depth-quick");
  await enterText(byId("quick-text"), `${MARK} pasted resume`);
}

/** What B sees in a browser that A never used. */
async function betaOnCleanBrowser() {
  openApp();
  await click("mode-real");
  await signIn("beta");
  const pages = await readWholeApp();
  cleanup();
  localStorage.clear();
  return pages;
}

describe("two accounts in one tab", () => {
  it("shows B exactly what a clean browser shows after A signs out", async () => {
    const clean = await betaOnCleanBrowser();
    openApp();
    await click("mode-real");
    await signIn("alpha");
    await leaveTracesAsAlpha();
    expect(document.body.textContent).toContain(MARK);

    await click("logout");
    expect(JSON.stringify({ ...localStorage })).not.toMatch(/alpha/i);
    await signIn("beta");

    const pages = await readWholeApp();
    expect(JSON.stringify(pages)).not.toMatch(/alpha/i);
    expect(pages).toEqual(clean);
  });

  it("shows B exactly what a clean browser shows after A's session expires", async () => {
    const clean = await betaOnCleanBrowser();
    openApp();
    await click("mode-real");
    await signIn("alpha");
    await leaveTracesAsAlpha();
    api.expireCurrentToken();
    await click("quick-build-button");
    await screen.findByText(/Your session expired/);
    await signIn("beta");

    const pages = await readWholeApp();
    expect(JSON.stringify(pages)).not.toMatch(/alpha/i);
    expect(pages).toEqual(clean);
  });

  it("gives A back unfinished work after an expired session", async () => {
    openApp();
    await click("mode-real");
    await signIn("alpha");
    await leaveTracesAsAlpha();
    api.expireCurrentToken();
    await click("quick-build-button");
    await screen.findByText(/Your session expired/);
    await signIn("alpha");

    expect(field("quick-text").value).toBe(`${MARK} pasted resume`);
    await goTo("profile");
    expect(field("profile-name").value).toBe(`${MARK} name`);
    await goTo("resumes");
    expect(document.body.textContent).toContain(`${MARK} summary`);
  });

  it("never sends A's pasted text with B's token", async () => {
    api.state.importInProgress = true;
    openApp();
    await click("mode-real");
    await signIn("alpha");
    await enterText(byId("quick-text"), `${MARK} pasted`);
    await click("quick-build-button");
    await waitFor(() =>
      expect(api.calls.some((c) => c.path.endsWith("/import/text"))).toBe(true),
    );
    await click("logout");
    await signIn("beta");
    // The import retries every 1.5 seconds while it is in progress.
    await new Promise((resolve) => setTimeout(resolve, 1800));

    const leaked = api.calls.filter(
      (c) => c.email !== "alpha@example.com" && JSON.stringify(c.body).includes(MARK),
    );
    expect(leaked).toEqual([]);
  });
});

describe("session expired message", () => {
  it("stays away when resume polling outlives a sign-out", async () => {
    openApp();
    await click("mode-real");
    await signIn("alpha");
    await goTo("resumes");
    await click("generate-real");
    await waitFor(() =>
      expect(api.calls.some((c) => c.path === "/career-profile/resume")).toBe(true),
    );
    await click("logout");
    const before = api.calls.length;
    // Polling runs every 2 seconds.
    await new Promise((resolve) => setTimeout(resolve, 2300));
    expect(screen.queryByText(/Your session expired/)).toBeNull();
    expect(api.calls.length).toBe(before);
  });

  it("stays away after a wrong password", async () => {
    openApp();
    await click("mode-real");
    await submitLogin("alpha", "wrong");
    await screen.findByTestId("login-error");
    // Switching the form clears the error, uncovering any stale notice.
    await clickButton("No account yet? Create one");
    expect(screen.queryByText(/Your session expired/)).toBeNull();
  });
});
