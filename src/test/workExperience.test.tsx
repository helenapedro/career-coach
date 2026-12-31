import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installFakeApi } from "./fakeApi";
import {
  byId,
  click,
  clickButton,
  enterText,
  goTo,
  openApp,
  replaceText,
  signIn,
} from "./appDriver";

const user = userEvent.setup();
let api: ReturnType<typeof installFakeApi>;

beforeEach(() => {
  localStorage.clear();
  api = installFakeApi();
  openApp();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const tabs = () => screen.getAllByRole("tab");
const activeTab = () => screen.getByRole("tab", { selected: true });
const counter = () => byId("work-counter").textContent;
const status = () => byId("work-status").textContent;
/** The job on screen: its panel, without the hidden ones. */
const card = () =>
  within(document.getElementById(activeTab().getAttribute("aria-controls")!)!);
const shown = () =>
  [...document.querySelectorAll('[id^="work-panel-"]')].filter(
    (panel) => !panel.classList.contains("hidden"),
  );
const dialog = () => screen.queryByRole("alertdialog");
const choose = (name: string) =>
  user.click(within(dialog()!).getByRole("button", { name }));
const edit = async (fact: string, value: string) => {
  await user.click(card().getByRole("button", { name: `Edit ${fact}` }));
  const input = card().getByRole("textbox");
  await user.clear(input);
  if (value) await enterText(input, value);
};
const deleteJob = async () => {
  await user.click(card().getByRole("button", { name: "Delete experience" }));
  await choose("Delete");
};
const experienceCalls = (method: string) =>
  api.calls.filter(
    (c) => c.method === method && c.path.includes("/experiences/"),
  );

async function openReal(...jobs: [string, string][]) {
  for (const [title, employer] of jobs) api.addJob("alpha", title, employer);
  await click("mode-real");
  await signIn("alpha");
  await goTo("profile");
}
const openThree = () => openReal(["Nurse", "City Hospital"], ["Cook", "Bistro"]);

describe("switching", () => {
  beforeEach(openThree);

  it("shows one job at a time, with linked tabs and panels", async () => {
    expect(tabs()).toHaveLength(3);
    expect(shown()).toHaveLength(1);
    expect(counter()).toBe("1 / 3");
    expect(status()).toBe("");
    for (const tab of tabs()) {
      const panel = document.getElementById(tab.getAttribute("aria-controls")!)!;
      expect(panel.getAttribute("role")).toBe("tabpanel");
      expect(panel.getAttribute("aria-labelledby")).toBe(tab.id);
    }
    await click("work-next");
    expect(counter()).toBe("2 / 3");
    expect(status()).toBe("Nurse, City Hospital, 2 of 3");
    expect(card().getByRole("heading").textContent).toBe("Nurse, City Hospital");
  });

  it("stops at both ends", async () => {
    await click("work-previous");
    expect(counter()).toBe("1 / 3");
    await click("work-next");
    await click("work-next");
    await click("work-next");
    expect(counter()).toBe("3 / 3");
    expect(byId("work-next").getAttribute("aria-disabled")).toBe("true");
    expect(document.activeElement).toBe(byId("work-next"));
  });

  it("moves with the arrow keys, Home and End, on one tab stop", async () => {
    await user.click(tabs()[0]);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(tabs()[1]);
    expect(tabs().map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);
    await user.keyboard("{End}");
    expect(counter()).toBe("3 / 3");
    await user.keyboard("{ArrowRight}");
    expect(counter()).toBe("1 / 3");
    await user.keyboard("{ArrowLeft}{Home}");
    expect(document.activeElement).toBe(tabs()[0]);
  });

  it("shows all jobs without tab roles, and goes back to the same job", async () => {
    await click("work-next");
    await click("work-show-all");
    expect(shown()).toHaveLength(3);
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(document.querySelector('[role="tabpanel"]')).toBeNull();
    expect(status()).toBe("Showing all 3 jobs");
    await click("work-show-all");
    expect(counter()).toBe("2 / 3");
  });

  it("keeps the hidden jobs for printing", () => {
    const hidden = document.querySelectorAll('[id^="work-panel-"].hidden');
    expect(hidden).toHaveLength(2);
    for (const panel of hidden)
      expect(panel.classList.contains("print:block")).toBe(true);
  });

  it("speaks Portuguese", async () => {
    await clickButton("PT");
    await click("work-next");
    expect(status()).toBe("Nurse, City Hospital, 2 de 3");
    expect(byId("work-show-all").textContent).toBe("Mostrar todas");
  });
});

describe("unsaved edits", () => {
  beforeEach(openThree);

  it("asks before switching, and can stay", async () => {
    await edit("Job title", "Head of tests");
    await click("work-next");
    expect(dialog()).toBeTruthy();
    await choose("Keep editing");
    expect(counter()).toBe("1 / 3");
    const input = card().getByRole("textbox") as HTMLInputElement;
    expect(input.value).toBe("Head of tests");
    expect(document.activeElement).toBe(input);

    await user.click(tabs()[2]);
    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(counter()).toBe("1 / 3");
  });

  it("saves, then switches", async () => {
    await edit("Job title", "Head of tests");
    await click("work-next");
    await choose("Save");
    expect(counter()).toBe("2 / 3");
    expect(document.activeElement).toBe(activeTab());
    await waitFor(() => expect(experienceCalls("PATCH")).toHaveLength(1));
    expect(tabs()[0].textContent).toContain("Head of tests");
    await screen.findByText(
      "Job title updated: Head of tests, alpha employer",
    );
  });

  it("discards, then switches", async () => {
    await edit("Job title", "Head of tests");
    await user.click(tabs()[1]);
    await choose("Discard changes");
    expect(counter()).toBe("2 / 3");
    await click("work-previous");
    expect(card().queryByRole("textbox")).toBeNull();
    expect(card().getByText("alpha title")).toBeTruthy();
    expect(experienceCalls("PATCH")).toHaveLength(0);
  });

  it("stays and shows the error when the edit cannot be saved", async () => {
    await edit("Start date", "not a date");
    await click("work-next");
    await choose("Save");
    expect(dialog()).toBeNull();
    expect(counter()).toBe("1 / 3");
    expect(card().getByRole("textbox").parentElement!.textContent).toMatch(/date/i);
    expect(experienceCalls("PATCH")).toHaveLength(0);
  });

  it("does not ask about an edit that changed nothing", async () => {
    await user.click(card().getByRole("button", { name: "Edit Employer" }));
    await click("work-next");
    expect(dialog()).toBeNull();
    expect(counter()).toBe("2 / 3");
    await click("work-previous");
    expect(card().queryByRole("textbox")).toBeNull();
  });

  it("keeps the edit through Show all and the section filter", async () => {
    await click("work-next");
    await edit("Employer", "Draft Hospital");
    await click("work-show-all");
    expect(dialog()).toBeNull();
    await click("filter-skills");
    await click("filter-all");
    await click("work-show-all");
    expect(dialog()).toBeNull();
    expect(counter()).toBe("2 / 3");
    expect((card().getByRole("textbox") as HTMLInputElement).value).toBe(
      "Draft Hospital",
    );
  });

  it("goes back to the edited job, and asks about any other", async () => {
    await click("work-show-all");
    const [, second, third] = shown().map((panel) =>
      within(panel as HTMLElement),
    );
    for (const panel of [second, third]) {
      await user.click(panel.getByRole("button", { name: "Edit Employer" }));
      await replaceText(panel.getByRole("textbox"), "Changed");
    }
    await click("work-show-all");
    expect(dialog()!.textContent).toContain("Cook, Bistro");
    expect(dialog()!.textContent).not.toContain("City Hospital");
    await choose("Discard changes");
    expect(counter()).toBe("2 / 3");
    expect((card().getByRole("textbox") as HTMLInputElement).value).toBe("Changed");
  });
});

describe("Real mode", () => {
  it("stays on the job after a save and the refresh behind it", async () => {
    await openThree();
    await click("work-next");
    await edit("Employer", "General Hospital");
    const before = api.calls.length;
    await user.click(card().getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(
        api.calls.slice(before).some((c) => c.path === "/career-profile"),
      ).toBe(true),
    );
    expect(counter()).toBe("2 / 3");
    expect(activeTab().textContent).toBe("NurseGeneral Hospital");
  });

  it("restores a refused save without leaving the job", async () => {
    await openThree();
    await click("work-next");
    api.state.refuseExperienceWrites = true;
    await edit("Employer", "General Hospital");
    await user.click(card().getByRole("button", { name: "Save" }));
    await screen.findByTestId("profile-error");
    await waitFor(() =>
      expect(activeTab().textContent).toBe("NurseCity Hospital"),
    );
    expect(counter()).toBe("2 / 3");
  });

  it("moves to the neighbour after a delete, down to the empty state", async () => {
    await openThree();
    await user.click(tabs()[2]);
    await deleteJob();
    await waitFor(() => expect(counter()).toBe("2 / 2"));
    expect(status()).toBe("Nurse, City Hospital, 2 of 2");
    expect(document.activeElement).toBe(activeTab());

    await click("work-previous");
    await deleteJob();
    await waitFor(() => expect(screen.queryAllByRole("tab")).toHaveLength(0));
    expect(screen.queryByTestId("work-next")).toBeNull();
    expect(screen.queryByTestId("work-show-all")).toBeNull();
    expect(document.activeElement).toBe(shown()[0]);
    expect(shown()[0].getAttribute("aria-label")).toBe("Nurse, City Hospital");

    await clickButton("Delete experience");
    await choose("Delete");
    await waitFor(() => expect(shown()).toHaveLength(0));
    expect(document.activeElement?.tagName).toBe("P");
    expect(experienceCalls("DELETE")).toHaveLength(3);
  });

  it("keeps the job when the server refuses the delete", async () => {
    await openThree();
    await click("work-next");
    api.state.refuseExperienceWrites = true;
    await deleteJob();
    await screen.findByTestId("profile-error");
    expect(dialog()).toBeNull();
    expect(counter()).toBe("2 / 3");
    expect(document.activeElement?.textContent).toBe("Delete experience");
  });

  it("does not pull focus back when the user moved on during a delete", async () => {
    await openThree();
    await deleteJob();
    const box = byId("profile-entry-new-skills");
    box.focus();
    await waitFor(() => expect(counter()).toBe("1 / 2"));
    expect(document.activeElement).toBe(box);
  });

  it("shows a single job without a switcher", async () => {
    await openReal();
    expect(shown()).toHaveLength(1);
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(screen.queryByTestId("work-counter")).toBeNull();
  });
});

describe("Demo mode", () => {
  beforeEach(async () => {
    await click("quick-sample");
    await click("quick-build-button");
    await click("quick-confirm");
    await goTo("profile");
  });

  it("switches, edits and deletes the sample jobs", async () => {
    const count = tabs().length;
    expect(count).toBeGreaterThan(1);
    const second = tabs()[1].getAttribute("aria-label");
    await click("work-next");
    expect(counter()).toBe(`2 / ${count}`);
    expect(status()).toContain(second!);

    await edit("Employer", "Example Bakery");
    await click("work-previous");
    await choose("Save");
    expect(counter()).toBe(`1 / ${count}`);
    expect(tabs()[1].textContent).toContain("Example Bakery");

    await deleteJob();
    expect(document.activeElement?.getAttribute("aria-label")).toContain(
      "Example Bakery",
    );
  });
});
