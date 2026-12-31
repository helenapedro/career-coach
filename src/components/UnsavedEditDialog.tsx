import type { KeyboardEvent } from "react";
import { useLanguage } from "../i18n/LanguageContext";

interface UnsavedEditDialogProps {
  /** The job or jobs with an unsaved edit. */
  label: string;
  onSave: () => void;
  onDiscard: () => void;
  onStay: () => void;
}

/** Asks what to do with an unsaved edit before it leaves the screen. */
export function UnsavedEditDialog({
  label,
  onSave,
  onDiscard,
  onStay,
}: UnsavedEditDialogProps) {
  const { t } = useLanguage();

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onStay();
    }
    if (event.key !== "Tab") return;
    // Keeps keyboard focus on the three choices.
    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const step = event.shiftKey ? buttons.length - 1 : 1;
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    event.preventDefault();
    buttons[(Math.max(at, 0) + step) % buttons.length].focus();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="alertdialog"
      aria-modal="true"
      aria-label={t("work.unsavedTitle")}
      aria-describedby="work-unsaved-body"
      onKeyDown={onKeyDown}
    >
      <div className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-lg">
        <h3 className="text-base font-semibold">{t("work.unsavedTitle")}</h3>
        <p
          id="work-unsaved-body"
          className="mt-2 break-words text-sm text-muted-foreground"
        >
          {t("work.unsavedBody", { label })}
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onStay}
            className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
          >
            {t("work.keepEditing")}
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="rounded-lg border px-4 py-2 text-sm font-medium text-destructive transition-colors hover:bg-accent"
          >
            {t("work.discard")}
          </button>
          <button
            type="button"
            autoFocus
            onClick={onSave}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            {t("profile.save")}
          </button>
        </div>
      </div>
    </div>
  );
}
