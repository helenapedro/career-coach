import { Plus, RotateCcw } from "lucide-react";
import type { View } from "../types";
import { useLanguage } from "../i18n/LanguageContext";

interface ConfirmedActionsProps {
  onAddAnother: () => void;
  onStartOver: () => void;
  onNavigate: (view: View) => void;
}

/** Next-step actions shown under the latest confirmation message. */
export function ConfirmedActions({
  onAddAnother,
  onStartOver,
  onNavigate,
}: ConfirmedActionsProps) {
  const { t } = useLanguage();
  const bordered =
    "rounded-lg border px-3.5 py-1.5 text-[13px] font-medium transition-colors hover:bg-accent";

  return (
    <>
      <button
        type="button"
        onClick={onAddAnother}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden />
        {t("confirmed.addAnother")}
      </button>
      <button
        type="button"
        onClick={() => onNavigate("profile")}
        className={bordered}
      >
        {t("confirmed.viewProfile")}
      </button>
      <button
        type="button"
        onClick={() => onNavigate("resumes")}
        className={bordered}
      >
        {t("confirmed.viewResumes")}
      </button>
      <button
        type="button"
        onClick={onStartOver}
        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden />
        {t("proposal.startOver")}
      </button>
    </>
  );
}

interface DateChoiceActionsProps {
  onUseAsWritten: () => void;
  onTypeAgain: () => void;
}

/** Escape hatch when a date cannot be parsed after two attempts. */
export function DateChoiceActions({
  onUseAsWritten,
  onTypeAgain,
}: DateChoiceActionsProps) {
  const { t } = useLanguage();
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={onUseAsWritten}
        className="rounded-lg bg-primary px-3.5 py-1.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        {t("date.useAsWritten")}
      </button>
      <button
        type="button"
        onClick={onTypeAgain}
        className="rounded-lg border px-3.5 py-1.5 text-[13px] font-medium transition-colors hover:bg-accent"
      >
        {t("date.typeAgain")}
      </button>
    </div>
  );
}
