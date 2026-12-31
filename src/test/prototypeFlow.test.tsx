import { cleanup, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { installFakeApi } from "./fakeApi";
import {
  byId,
  click,
  clickButton,
  enterText,
  field,
  goTo,
  openApp,
  replaceText,
  signIn,
} from "./appDriver";

beforeEach(() => {
  localStorage.clear();
  installFakeApi();
  openApp();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const preview = () => within(byId("resume-preview"));
const reviewFirstJob = async () => {
  await click("quick-sample-first-job");
  await click("quick-build-button");
};

const confirmReset = async () => {
  const button = within(
    screen.getByRole("alertdialog", { hidden: true }),
  ).getByText("Reset demo");
  button.click();
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
};

it("names the first page Build profile and tells the browser the language", async () => {
  expect(document.documentElement.lang).toBe("en");
  expect(byId("bottom-nav-interviews").textContent).toBe("Build profile");
  await clickButton("PT");
  expect(byId("bottom-nav-interviews").textContent).toBe("Criar perfil");
  expect(document.documentElement.lang).toBe("pt-PT");
});

it("gives back cleared text", async () => {
  await enterText(byId("quick-text"), "my pasted text");
  await click("quick-clear");
  expect(field("quick-text").value).toBe("");
  await click("quick-undo-clear");
  expect(field("quick-text").value).toBe("my pasted text");
});

it("shows findings dashed, and confirms them one at a time", async () => {
  await reviewFirstJob();
  expect(byId("review-count").textContent).toBe("6 to review");
  expect(preview().getAllByTestId("preview-pending-entry")).toHaveLength(6);

  await click("import-confirm-skills");
  expect(byId("review-count").textContent).toBe("4 to review");
  expect(preview().getAllByTestId("preview-pending-entry")).toHaveLength(4);
  expect(byId("preview-confirmed").textContent).toContain("2 confirmed");
  expect(byId("bottom-nav-profile").textContent).toContain("2 confirmed");

  for (const kind of ["education", "training", "languages"])
    await click(`import-confirm-${kind}`);
  expect(field("quick-text").value).toBe("");
  expect(screen.queryAllByTestId("preview-pending-entry")).toHaveLength(0);
});

it("interviews about education, and saves only after the review", async () => {
  await click("depth-guided");
  await click("topic-education");
  await enterText(
    byId("composer-input"),
    "Nursing degree, University of Porto, 2021",
  );
  await clickButton("Send");
  expect(field("topic-institution").value).toBe("University of Porto");
  expect(byId("preview-confirmed").textContent).toContain("0 confirmed");

  await replaceText(byId("topic-dates"), "2022");
  await click("topic-confirm");
  expect(
    preview().getByText("Nursing degree, University of Porto, 2022"),
  ).toBeTruthy();
  expect(byId("topic-education").textContent).toBe("Education (1)");
});

it("places a sample answer in the box without sending it", async () => {
  await click("depth-guided");
  await click("sample-answer");
  expect(field("composer-input").value).toBe("Riverside Hotel");
  expect(screen.queryByText("Riverside Hotel")).toBeNull();
});

it("filters sections and keeps unsaved text in the hidden ones", async () => {
  await reviewFirstJob();
  await click("quick-confirm");
  await goTo("profile");
  await enterText(byId("profile-entry-new-languages"), "French");
  await click("filter-skills");
  expect(byId("filter-skills").textContent).toBe("Skills (2)");
  expect(byId("profile-section-languages").closest(".hidden")).toBeTruthy();
  expect(byId("profile-section-skills").closest(".hidden")).toBeNull();
  await click("filter-all");
  expect(field("profile-entry-new-languages").value).toBe("French");
  await click("profile-entry-add-languages");
  await waitFor(() =>
    expect(byId("filter-languages").textContent).toBe("Languages (3)"),
  );
});

it("puts demo header details and style on the demo resume only", async () => {
  await reviewFirstJob();
  await click("quick-confirm");
  await goTo("profile");
  await enterText(byId("header-location"), "Braga");
  await click("header-save");
  await goTo("resumes");
  expect(preview().getByText("Braga")).toBeTruthy();
  expect(byId("resume-left-out").textContent).toBe(
    "Left out because they are empty: Work experience. You can create a resume without work experience.",
  );
  await click("font-serif");
  expect(byId("resume-preview").className).toContain("font-serif");
});

it("asks before resetting the demo, then clears it", async () => {
  await reviewFirstJob();
  await click("import-confirm-skills");
  await click("demo-reset");
  await clickButton("Cancel");
  expect(byId("preview-confirmed").textContent).toContain("2 confirmed");
  await click("demo-reset");
  await confirmReset();
  expect(byId("preview-confirmed").textContent).toContain("0 confirmed");
});
it("offers no demo-only feature in Real mode", async () => {
  await click("mode-real");
  await signIn("alpha");
  const none = () => {
    expect(screen.queryAllByText("Demo only")).toHaveLength(0);
    for (const id of [
      "demo-reset",
      "header-save",
      "resume-options",
      "topic-skills",
      "sample-answer",
    ])
      expect(screen.queryByTestId(id)).toBeNull();
  };
  none();
  await click("depth-guided");
  none();
  await goTo("profile");
  none();
  await goTo("resumes");
  none();
});
