import { useState } from "react";
import type { ExtraSectionKind, ProfileFilter, SectionEntry } from "../types";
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
  entries: SectionEntry[];
  /** The section to show, or "all". Others stay mounted but hidden. */
  filter: ProfileFilter;
  onAddEntry: (kind: ExtraSectionKind, entry: string) => Promise<boolean>;
  onUpdateEntry: (originProposalId: string, entry: string) => void;
  onDeleteEntry: (originProposalId: string) => void;
}

/**
 * The profile sections beyond work experience: education, training,
 * languages, and skills. Each entry is edited and deleted on its own.
 * Empty sections stay visible, so a first entry can be added without
 * an import.
 */
export function ExtraSectionsPanel({
  entries,
  filter,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}: ExtraSectionsProps) {
  const { t } = useLanguage();
  const [entryDrafts, setEntryDrafts] = useState<Record<string, string>>({});
  const [newEntryDrafts, setNewEntryDrafts] = useState<
    Record<ExtraSectionKind, string>
  >({ education: "", training: "", languages: "", skills: "" });
  const [adding, setAdding] = useState<ExtraSectionKind | null>(null);
  const [deleting, setDeleting] = useState<SectionEntry | null>(null);

  const addEntry = async (kind: ExtraSectionKind) => {
    const entry = newEntryDrafts[kind].trim();
    if (!entry || adding) return;
    setAdding(kind);
    const saved = await onAddEntry(kind, entry);
    setAdding(null);
    // A failed save keeps the text, so it can be tried again.
    if (saved) setNewEntryDrafts((prev) => ({ ...prev, [kind]: "" }));
  };

  const saveEntry = (item: SectionEntry) => {
    const entry = (entryDrafts[item.originProposalId] ?? item.entry).trim();
    if (!entry) return;
    onUpdateEntry(item.originProposalId, entry);
    // Back to showing the saved value, whatever the server made of it.
    setEntryDrafts((prev) => {
      const { [item.originProposalId]: _saved, ...rest } = prev;
      return rest;
    });
  };

  return (
    <>
      {(Object.keys(SECTION_KEYS) as ExtraSectionKind[]).map((kind) => (
        <ProfileSection
          key={kind}
          title={t(SECTION_KEYS[kind].title)}
          body={t(SECTION_KEYS[kind].body)}
          count={entries.filter((item) => item.kind === kind).length}
          hidden={filter !== "all" && filter !== kind}
        >
          <div data-testid={`profile-section-${kind}`}>
            <div className="flex flex-col gap-2">
              {!entries.some((item) => item.kind === kind) && (
                <p className="text-sm text-muted-foreground">
                  {t("profile.sectionEmpty")}
                </p>
              )}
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
                      className="min-w-0 flex-1 basis-full rounded-lg sm:basis-0 border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40"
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
                  className="min-w-0 flex-1 basis-full rounded-lg sm:basis-0 border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40"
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
          </div>
        </ProfileSection>
      ))}

      {deleting && (
        <ConfirmDeleteDialog
          title={t("profile.deleteEntryTitle")}
          body={t("profile.deleteEntryBody", { label: deleting.entry })}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onDeleteEntry(deleting.originProposalId);
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}
