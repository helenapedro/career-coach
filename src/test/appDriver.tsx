import { StrictMode } from "react";
import { configure, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { LanguageProvider } from "../i18n/LanguageContext";
import type { View } from "../types";

// A busy machine must not fail a test that would pass a moment later.
configure({ asyncUtilTimeout: 8000 });

const user = userEvent.setup();
export const byId = (id: string) => screen.getByTestId(id);
export const field = (id: string) => byId(id) as HTMLInputElement;

export function openApp() {
  return render(
    <StrictMode>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </StrictMode>,
  );
}

export const click = async (id: string) =>
  user.click(await screen.findByTestId(id));
export const clickButton = async (name: string) =>
  // hidden skips a slow visibility check on every element.
  user.click(await screen.findByRole("button", { name, hidden: true }));
export const goTo = (view: View) => click(`bottom-nav-${view}`);

/** Pastes, because typing re-renders the whole app for every key. */
export async function enterText(element: Element, text: string) {
  await user.click(element);
  await user.paste(text);
}

export async function replaceText(element: Element, text: string) {
  await user.clear(element);
  await enterText(element, text);
}

export async function submitLogin(name: string, password: string) {
  await replaceText(await screen.findByTestId("login-email"), `${name}@example.com`);
  await replaceText(byId("login-password"), password);
  await click("login-submit");
}

/** Signs in and waits until the account's own profile is loaded. */
export async function signIn(name: string, password = "correct-password") {
  await submitLogin(name, password);
  await screen.findByTestId("bottom-nav");
  await waitFor(() => {
    if (!document.body.textContent?.includes(`${name} skill`))
      throw new Error(`profile of ${name} not loaded`);
  });
}

/** Everything a person could read on screen, input values included. */
export function visibleText(): string {
  const values = [
    ...document.querySelectorAll<HTMLInputElement>("input, textarea"),
  ].map((element) => element.value);
  return [document.body.textContent, ...values]
    .join("\n")
    .replace(/\d+\.\d+s|\d+m \d+s/g, "<duration>");
}

/** Text of every page and both interview depths. */
export async function readWholeApp(): Promise<Record<string, string>> {
  const pages: Record<string, string> = {};
  await goTo("interviews");
  pages.quick = visibleText();
  await click("depth-guided");
  pages.guided = visibleText();
  await click("depth-quick");
  await goTo("profile");
  pages.profile = visibleText();
  await goTo("resumes");
  pages.resumes = visibleText();
  await clickButton("Edit summary");
  pages.summaryEditor = visibleText();
  await clickButton("Cancel");
  return pages;
}
