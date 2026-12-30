import { useEffect, useState } from "react";
import type {
  ExtraSectionKind,
  ExtraSections,
  SectionEntry,
} from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import type { TranslationKey } from "../i18n/en";
import { ConfirmDeleteDialog } from "./ConfirmDeleteDialog";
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
   * Real mode: a name edit has no endpoint yet, so it stays in this
   * session and the panel says so. Sections are saved.
   */
  localOnly?: boolean;
  candidateName: string | null;
  onCandidateName: (name: string | null) => void;
  sections: ExtraSections;
  onUpdateSection: (kind: ExtraSectionKind, entries: string[]) => void;
  /**
   * Real mode: confirmed entries with backend identifiers. When
   * present, each entry edits and deletes on its own and new entries
   * can be added; absent in Demo, where a section edits as a block
   * of lines.
   */
  entries?: SectionEntry[];
  onAddEntry?: (kind: ExtraSectionKind, entry: string) => Promise<boolean>;
  onUpdateEntry?: (originProposalId: string, entry: string) => void;
  onDeleteEntry?: (originProposalId: string) => void;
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
  entries,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}: ExtraSectionsProps) {
  const { t } = useLanguage();
  const [nameDraft, setNameDraft] = useState(candidateName ?? "");
  const [drafts, setDrafts] = useState<Record<ExtraSectionKind, string>>({
    education: sections.education.join("\n"),
    training: sections.training.join("\n"),
    languages: sections.languages.join("\n"),
    skills: sections.skills.join("\n"),
  });

  const [entryDrafts, setEntryDrafts] = useState<Record<string, string>>({});
  const [newEntryDrafts, setNewEntryDrafts] = useState<
    Record<ExtraSectionKind, string>
  >({ education: "", training: "", languages: "", skills: "" });
  const [adding, setAdding] = useState<ExtraSectionKind | null>(null);
  const [deleting, setDeleting] = useState<SectionEntry | null>(null);

  const addEntry = async (kind: ExtraSectionKind) => {
    const entry = newEntryDrafts[kind].trim();
    if (!entry || !onAddEntry || adding) return;
    setAdding(kind);
    const saved = await onAddEntry(kind, entry);
    setAdding(null);
    // A failed save keeps the text, so it can be tried again.
    if (saved) setNewEntryDrafts((prev) => ({ ...prev, [kind]: "" }));
  };

  const saveEntry = (item: SectionEntry) => {
    const entry = (entryDrafts[item.originProposalId] ?? item.entry).trim();
    if (!entry) return;
    onUpdateEntry?.(item.originProposalId, entry);
    // Back to showing the saved value, whatever the server made of it.
    setEntryDrafts((prev) => {
      const { [item.originProposalId]: _saved, ...rest } = prev;
      return rest;
    });
  };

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
        // Real sections stay visible when empty, so a first entry can
        // be added without an import.
        .filter((kind) => entries || sections[kind].length > 0)
        .map((kind) => (
          <ProfileSection
            key={kind}
            title={t(SECTION_KEYS[kind].title)}
            body={t(SECTION_KEYS[kind].body)}
          >
            <div data-testid={`profile-section-${kind}`}>
              {entries ? (
                <div className="flex flex-col gap-2">
                  {entries
                    .filter((item) => item.kind === kind)
                    .map((item) => (
                      <div
                        key={item.originProposalId}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <input
                          value={entryDrafts[item.originProposalId] ?? item.entry}
                          onChange={(event) =>
                            setEntryDrafts({
                              ...entryDrafts,
                              [item.originProposalId]: event.target.value,
                            })
                          }
                          aria-label={t("profile.editFact")}
                          data-testid={`profile-entry-edit-${kind}`}
                          className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40"
                        />
                        <button
                          type="button"
                          data-testid={`profile-entry-save-${kind}`}
                          disabled={
                            !(
                              entryDrafts[item.originProposalId] ?? item.entry
                            ).trim()
                          }
                          onClick={() => saveEntry(item)}
                          className="rounded-lg bg-primary px-3 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                        >
                          {t("profile.save")}
                        </button>
                        <button
                          type="button"
                          data-testid={`profile-entry-delete-${kind}`}
                          onClick={() => setDeleting(item)}
                          className="rounded-lg border bg-card px-3 py-2 text-[13px] font-medium transition-colors hover:bg-accent"
                        >
                          {t("profile.deleteEntry")}
                        </button>
                      </div>
                    ))}
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={newEntryDrafts[kind]}
                      onChange={(event) =>
                        setNewEntryDrafts({
                          ...newEntryDrafts,
                          [kind]: event.target.value,
                        })
                      }
                      aria-label={t("profile.addEntry")}
                      data-testid={`profile-entry-new-${kind}`}
                      className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40"
                    />
                    <button
                      type="button"
                      data-testid={`profile-entry-add-${kind}`}
                      disabled={adding !== null || !newEntryDrafts[kind].trim()}
                      onClick={() => void addEntry(kind)}
                      className="rounded-lg border bg-card px-3 py-2 text-[13px] font-medium transition-colors hover:bg-accent disabled:opacity-50"
                    >
                      {t("profile.addEntry")}
                    </button>
                  </div>
                </div>
              ) : (
                <>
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
                </>
              )}
            </div>
          </ProfileSection>
        ))}

      {deleting && (
        <ConfirmDeleteDialog
          title={t("profile.deleteEntryTitle")}
          body={t("profile.deleteEntryBody", { label: deleting.entry })}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onDeleteEntry?.(deleting.originProposalId);
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}
