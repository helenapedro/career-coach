import { useState } from "react";
import type { Mode, ProfileFilter, View } from "../types";
import type { InterviewState } from "../hooks/useInterview";
import { useLanguage } from "../i18n/LanguageContext";
import { PageHeader } from "../components/PageHeader";
import { FactsCard } from "../components/FactPanel";
import { IdentityPanel } from "../components/IdentityPanel";
import { PillGroup } from "../components/PillGroup";
import { ProfileSection } from "../components/ProfileSection";
import { ExperienceGroup } from "../components/ExperienceGroup";
import { ActivityCard, GuidanceCard } from "../components/ProfileCards";
import { ExtraSectionsPanel } from "../components/ExtraSections";

interface CareerProfilePageProps {
  interview: InterviewState;
  mode: Mode;
  onNavigate: (view: View) => void;
}

/**
 * The profile as a knowledge base, not a document: sections of confirmed
 * facts with source notes and controls on the left, completeness
 * guidance and recent activity on the right. The resume document view
 * lives on the Resumes page.
 */
export function CareerProfilePage({
  interview,
  mode,
  onNavigate,
}: CareerProfilePageProps) {
  const { t } = useLanguage();
  const experiences = interview.confirmedExperiences;
  const [chosenFilter, setFilter] = useState<ProfileFilter>("all");
  const total = experiences.length + interview.sectionEntries.length;
  // With nothing confirmed the filter is gone, so nothing may be hidden.
  const filter = total > 0 ? chosenFilter : "all";
  const filters = (
    ["all", "work", "education", "training", "languages", "skills"] as const
  ).map((value) => ({
    value,
    label: `${
      value === "all"
        ? t("profile.filterAll")
        : value === "work"
          ? t("profile.sectionWork")
          : t(`section.${value}`)
    } (${
      value === "all"
        ? total
        : value === "work"
          ? experiences.length
          : interview.extraSections[value].length
    })`,
  }));
  const collecting =
    interview.phase !== "confirmed" && interview.collectedCount > 0;
  // The current-experience card only appears while collecting; the
  // empty state is the section card plus guidance, one message.
  const showCurrent = collecting;

  const goToInterview = () => {
    if (interview.phase === "confirmed") interview.addAnotherExperience();
    onNavigate("interviews");
  };

  return (
    <>
      <PageHeader
        eyebrowKey="profile.eyebrow"
        titleKey="profile.title"
        subtitleKey="profile.subtitle"
      />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {interview.errorMessage && (
            <div
              role="alert"
              data-testid="profile-error"
              className="sticky top-3 z-20 flex items-start justify-between gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <span>
                <strong>{t("real.errorTitle")}.</strong>{" "}
                {interview.errorMessage}
              </span>
              <button
                type="button"
                onClick={interview.clearError}
                className="shrink-0 font-medium underline-offset-4 hover:underline"
              >
                {t("real.dismiss")}
              </button>
            </div>
          )}
          <IdentityPanel interview={interview} localOnly={mode === "real"} />
          {total > 0 && (
            <PillGroup
              label={t("profile.filterLabel")}
              testId="filter"
              options={filters}
              value={filter}
              onChange={setFilter}
            />
          )}
          <ProfileSection
            title={t("profile.sectionWork")}
            body={t("profile.sectionWorkBody")}
            count={experiences.length}
            hidden={filter !== "all" && filter !== "work"}
          >
            {experiences.map((experience) => (
              <ExperienceGroup
                key={experience.id}
                experience={experience}
                onUpdateFact={interview.updateConfirmedFact}
                onDelete={interview.deleteExperience}
              />
            ))}
            {experiences.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {t("evidence.empty")}
              </p>
            )}
          </ProfileSection>
          <ExtraSectionsPanel
            entries={interview.sectionEntries}
            filter={filter}
            onAddEntry={interview.addSectionEntry}
            onUpdateEntry={interview.updateSectionEntry}
            onDeleteEntry={interview.deleteSectionEntry}
          />
          {showCurrent && (
            <FactsCard
              facts={interview.facts}
              collectedCount={interview.collectedCount}
              confirmedCount={interview.confirmedCount}
              confirmed={interview.phase === "confirmed"}
              coachingOriginal={interview.coachingOriginal}
            />
          )}
        </div>
        <div className="flex flex-col gap-4">
          <GuidanceCard
            confirmedCount={experiences.length}
            ctaLabel={
              experiences.length > 0 && interview.phase === "confirmed"
                ? t("confirmed.addAnother")
                : t("profile.goToInterview")
            }
            onCta={goToInterview}
          />
          <ActivityCard activity={interview.activity} />
        </div>
      </div>
    </>
  );
}
