import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { installFakeApi } from "./fakeApi";
import {
  byId,
  click,
  enterText,
  clickButton,
  field,
  goTo,
  openApp,
  replaceText,
  signIn,
} from "./appDriver";

const ANSWER = "I worked at Contoso";
let api: ReturnType<typeof installFakeApi>;

beforeEach(async () => {
  localStorage.clear();
  api = installFakeApi();
  openApp();
  await click("mode-real");
  await signIn("alpha");
  await click("depth-guided");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function send(text: string) {
  await enterText(byId("composer-input"), text);
  await clickButton("Send");
}

it("returns a failed answer to the composer and retries with the same key", async () => {
  api.turnOutcomes.push("agentDown");
  await send(ANSWER);
  await waitFor(() => expect(field("composer-input").value).toBe(ANSWER));
  expect(screen.queryByText(ANSWER)).toBeNull();

  await clickButton("Send");
  await screen.findByText("alpha@example.com reply");
  const [first, second] = api.turns();
  expect(second.body.idempotencyKey).toBe(first.body.idempotencyKey);
  expect(field("composer-input").value).toBe("");
});

it("uses a new key when the answer changed before resending", async () => {
  api.turnOutcomes.push("agentDown");
  await send(ANSWER);
  await waitFor(() => expect(field("composer-input").value).toBe(ANSWER));
  await replaceText(byId("composer-input"), "Something else");
  await clickButton("Send");
  await screen.findByText("alpha@example.com reply");
  const [first, second] = api.turns();
  expect(second.body.idempotencyKey).not.toBe(first.body.idempotencyKey);
});

it("does not offer a resend when the server saved the answer", async () => {
  api.turnOutcomes.push("lostResponse");
  await send(ANSWER);
  await screen.findByText("alpha@example.com reply");
  await waitFor(() => expect(field("composer-input").disabled).toBe(false));
  expect(field("composer-input").value).toBe("");
  expect(screen.getAllByText(ANSWER)).toHaveLength(1);
});

it("keeps the answer and its key across an expired session", async () => {
  api.expireCurrentToken();
  await send(ANSWER);
  await screen.findByText(/Your session expired/);
  await signIn("alpha");
  await click("depth-guided");
  expect(field("composer-input").value).toBe(ANSWER);
  await clickButton("Send");
  await screen.findByText("alpha@example.com reply");
  const [first, second] = api.turns();
  expect(second.body.idempotencyKey).toBe(first.body.idempotencyKey);
});

it("asks before deleting a section entry", async () => {
  const deletes = () => api.calls.filter((call) => call.method === "DELETE");
  await goTo("profile");
  await click("profile-entry-delete-skills");
  expect(deletes()).toHaveLength(0);
  await clickButton("Cancel");
  expect(deletes()).toHaveLength(0);
  expect(field("profile-entry-edit-skills").value).toBe("alpha skill");

  await click("profile-entry-delete-skills");
  await clickButton("Delete");
  await waitFor(() =>
    expect(screen.queryByTestId("profile-entry-edit-skills")).toBeNull(),
  );
  expect(deletes()).toHaveLength(1);
});
