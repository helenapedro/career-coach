import { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

/** Clears the pasted text, and offers it back until something is typed. */
export function ClearTextButton({
  text,
  onChange,
  disabled = false,
}: {
  text: string;
  onChange: (text: string) => void;
  disabled?: boolean;
}) {
  const { t } = useLanguage();
  const [cleared, setCleared] = useState<string | null>(null);
  const canUndo = cleared !== null && text === "";
  if (!canUndo && !text) return null;
  return (
    <button
      type="button"
      disabled={disabled}
      data-testid={canUndo ? "quick-undo-clear" : "quick-clear"}
      onClick={() => {
        setCleared(canUndo ? null : text);
        onChange(canUndo ? cleared : "");
      }}
      className="rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent disabled:opacity-50"
    >
      {canUndo ? t("quick.undoClear") : t("quick.clear")}
    </button>
  );
}
