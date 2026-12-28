import { useEffect, useState } from "react";
import type { ExtraSectionKind, ExtraSections } from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";
import { ProfileSection } from "./ProfileSection";

const SECTION_KEYS: Record<
  ExtraSectionKind,
  { title: TranslationKey; body: TranslationKey }
> = {
  education: {
    title: "section.education",
    body: "profile.sectionEducationBody",
  },
  training: {
    title: "section.training",
    body: "profile.sectionTrainingBody",
  },
  languages: {
    title: "section.languages",
    body: "profile.sectionLanguagesBody",
  },
  skills: { title: "section.skills", body: "profile.sectionSkillsBody" },
};

interface ExtraSectionsProps {
  /**
   * Real mode: name edits and extra sections have no endpoint yet,
   * so they stay in this session and the panel says so.
   */
  localOnly?: boolean;
  candidateName: string | null;
  onCandidateName: (name: string | null) => void;
  sections: ExtraSections;
  onUpdateSection: (kind: ExtraSectionKind, entries: string[]) => void;
}

/**
 * Identity and the profile sections beyond work experience:
 * education, training, languages, and skills as confirmed evidence
 * lines, editable one entry per line. The candidate name lives here
 * too, so a wrong or missing import name is correctable in the same
 * place every other fact is.
 */
export function ExtraSectionsPanel({
  localOnly = false,
  candidateName,
  onCandidateName,
  sections,
  onUpdateSection,
}: ExtraSectionsProps) {
  const { t } = useLanguage();
  const [nameDraft, setNameDraft] = useState(candidateName ?? "");
  const [drafts, setDrafts] = useState<Record<ExtraSectionKind, string>>({
    education: sections.education.join("\n"),
    training: sections.training.join("\n"),
    languages: sections.languages.join("\n"),
    skills: sections.skills.join("\n"),
  });

  useEffect(() => setNameDraft(candidateName ?? ""), [candidateName]);
  useEffect(() => {
    setDrafts({
      education: sections.education.join("\n"),
      training: sections.training.join("\n"),
      languages: sections.languages.join("\n"),
      skills: sections.skills.join("\n"),
    });
  }, [sections]);

  const inputClass =
    "mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring/40";
  const saveClass =
    "mt-2 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90";

  return (
    <>
      <ProfileSection
        title={t("profile.candidateName")}
        body={t("profile.candidateNameBody")}
      >
        {localOnly && (
          <p
            data-testid="profile-local-only"
            className="mb-3 text-xs leading-relaxed text-muted-foreground"
          >
            {t("profile.localOnlyNote")}
          </p>
        )}
        <div>
          <label className="block text-[13px] font-semibold">
            {t("profile.candidateName")}
            <input
              value={nameDraft}
              onChange={(event) => setNameDraft(event.target.value)}
              data-testid="profile-name"
              className={inputClass}
            />
          </label>
          <button
            type="button"
            data-testid="profile-name-save"
            onClick={() => onCandidateName(nameDraft)}
            className={saveClass}
          >
            {t("profile.save")}
          </button>
        </div>
      </ProfileSection>

      {(Object.keys(SECTION_KEYS) as ExtraSectionKind[])
        .filter((kind) => sections[kind].length > 0)
        .map((kind) => (
          <ProfileSection
            key={kind}
            title={t(SECTION_KEYS[kind].title)}
            body={t(SECTION_KEYS[kind].body)}
          >
            <div data-testid={`profile-section-${kind}`}>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
                {sections[kind].map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
              <label className="mt-3 block text-[13px] font-semibold">
                {t("profile.editFact")}
                <span className="ml-2 font-normal text-muted-foreground">
                  {t("profile.sectionEditHint")}
                </span>
                <textarea
                  value={drafts[kind]}
                  onChange={(event) =>
                    setDrafts({ ...drafts, [kind]: event.target.value })
                  }
                  rows={Math.min(5, Math.max(2, sections[kind].length))}
                  data-testid={`profile-section-edit-${kind}`}
                  className={inputClass}
                />
              </label>
              <button
                type="button"
                data-testid={`profile-section-save-${kind}`}
                onClick={() =>
                  onUpdateSection(
                    kind,
                    drafts[kind]
                      .split("\n")
                      .map((entry) => entry.trim())
                      .filter(Boolean),
                  )
                }
                className={saveClass}
              >
                {t("profile.save")}
              </button>
            </div>
          </ProfileSection>
        ))}
    </>
  );
}
