import { useState } from "react";
import { Briefcase, Check, Pencil, Trash2 } from "lucide-react";
import {
  FACT_ORDER,
  responsibilityBullets,
  type ConfirmedExperience,
  type FactKey,
} from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";
import { validateDateAnswer } from "../services/dateValidation";
import { FACT_ICONS } from "./FactPanel";

interface ExperienceGroupProps {
  experience: ConfirmedExperience;
  onUpdateFact: (id: number, fact: FactKey, value: string) => void;
  onDelete: (id: number) => void;
}

/**
 * One confirmed experience as structured evidence: fact rows with source
 * notes and inline editing, not document styling. The resume document
 * lives on the Resumes page.
 */
export function ExperienceGroup({
  experience,
  onUpdateFact,
  onDelete,
}: ExperienceGroupProps) {
  const { language, t } = useLanguage();
  const [editingFact, setEditingFact] = useState<FactKey | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const label = [experience.jobTitle, experience.employer]
    .filter(Boolean)
    .join(", ");
  const confirmedDate = new Intl.DateTimeFormat(
    language === "pt" ? "pt-PT" : "en-US",
    { dateStyle: "medium" },
  ).format(experience.confirmedAt);

  const startEdit = (fact: FactKey) => {
    setEditingFact(fact);
    setDraft(experience[fact] ?? "");
    setError(false);
  };

  const saveEdit = () => {
    if (!editingFact) return;
    const value = draft.trim();
    if (!value) {
      setError(true);
      return;
    }
    if (editingFact === "startDate" || editingFact === "endDate") {
      const result = validateDateAnswer(editingFact, value, experience, language);
      if (!result.ok) {
        setError(true);
        return;
      }
      onUpdateFact(experience.id, editingFact, result.normalized);
    } else {
      onUpdateFact(experience.id, editingFact, value);
    }
    setEditingFact(null);
    setError(false);
  };

  return (
    <article className="rounded-xl border bg-background p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Briefcase className="h-4 w-4" aria-hidden />
          </span>
          <h3 className="truncate text-[15px] font-semibold">{label}</h3>
        </div>
        <button
          type="button"
          onClick={() => setConfirmingDelete(true)}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          {t("profile.deleteExperience")}
        </button>
      </div>

      <ul className="mt-2 divide-y">
        {FACT_ORDER.map((key) => {
          const Icon = FACT_ICONS[key];
          const editing = editingFact === key;
          return (
            <li key={key} className="flex gap-3 py-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-secondary text-muted-foreground">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold">
                  {t(`fact.${key}` as TranslationKey)}
                </p>
                {editing ? (
                  <div className="mt-1.5">
                    {key === "responsibilities" ? (
                      <textarea
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        rows={3}
                        autoFocus
                        className="w-full rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40"
                      />
                    ) : (
                      <input
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        autoFocus
                        className="w-full max-w-sm rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40"
                      />
                    )}
                    {error && (
                      <p className="mt-1.5 text-xs font-medium text-destructive">
                        {t("profile.dateError")}
                      </p>
                    )}
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={saveEdit}
                        className="rounded-lg bg-primary px-3.5 py-1.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                      >
                        {t("profile.save")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingFact(null)}
                        className="rounded-lg border px-3.5 py-1.5 text-[13px] font-medium transition-colors hover:bg-accent"
                      >
                        {t("profile.cancel")}
                      </button>
                    </div>
                  </div>
                ) : (
                  experience[key] ? (
                    <>
                      {key === "responsibilities" ? (
                        <ul className="mt-0.5 list-disc space-y-1 break-words pl-5 text-sm">
                          {responsibilityBullets(
                            experience[key] as string,
                          ).map((bullet) => (
                            <li key={bullet}>{bullet}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-0.5 whitespace-pre-line break-words text-sm">
                          {experience[key]}
                        </p>
                      )}
                      <p className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                          <Check className="h-3 w-3" aria-hidden />
                          {t("panel.confirmed")}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {t(
                            experience.source === "import"
                              ? "profile.importedFromResume"
                              : "profile.confirmedInInterview",
                            { date: confirmedDate },
                          )}
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="mt-0.5 text-sm italic text-muted-foreground">
                      {t("panel.notCollected")}
                    </p>
                  )
                )}
              </div>
              {!editing && (
                <button
                  type="button"
                  onClick={() => startEdit(key)}
                  aria-label={`${t("profile.editFact")} ${t(`fact.${key}` as TranslationKey)}`}
                  className="inline-flex h-fit min-h-[40px] shrink-0 items-center gap-1 rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden />
                  {t("profile.editFact")}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {confirmingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          role="alertdialog"
          aria-modal="true"
          aria-label={t("profile.deleteTitle")}
        >
          <div className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-lg">
            <h3 className="text-base font-semibold">
              {t("profile.deleteTitle")}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("profile.deleteBody", { label })}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
              >
                {t("profile.cancel")}
              </button>
              <button
                type="button"
                onClick={() => onDelete(experience.id)}
                className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90"
              >
                {t("profile.deleteConfirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
