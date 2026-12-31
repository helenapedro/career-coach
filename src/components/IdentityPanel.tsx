import { useEffect, useState } from "react";
import type { InterviewState } from "../hooks/useInterview";
import { useLanguage } from "../i18n/LanguageContext";
import { DemoTag } from "./DemoTag";
import { ProfileSection } from "./ProfileSection";

const inputClass =
  "mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring/40";
const saveClass =
  "mt-2 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90";

/**
 * The top of the resume. The name can be corrected in both modes, but
 * has no endpoint, so Real mode says it stays in this session. The
 * other details have nowhere to go in Real mode and are Demo-only.
 */
export function IdentityPanel({
  interview,
  localOnly,
}: {
  interview: InterviewState;
  localOnly: boolean;
}) {
  const { t } = useLanguage();
  const { candidateName, contact, updateHeader } = interview;
  const [name, setName] = useState(candidateName ?? "");
  useEffect(() => setName(candidateName ?? ""), [candidateName]);

  return (
    <ProfileSection
      title={t("profile.candidateName")}
      body={t("profile.candidateNameBody")}
    >
      {localOnly && (
        <p
          data-testid="profile-local-only"
          className="text-xs leading-relaxed text-muted-foreground"
        >
          {t("profile.localOnlyNote")}
        </p>
      )}
      <div>
        <label className="block text-[13px] font-semibold">
          {t("profile.candidateName")}
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            data-testid="profile-name"
            className={inputClass}
          />
        </label>
        <button
          type="button"
          data-testid="profile-name-save"
          onClick={() => interview.setCandidateName(name)}
          className={saveClass}
        >
          {t("profile.save")}
        </button>
      </div>
      {contact && updateHeader && (
        <HeaderForm
          key={JSON.stringify([interview.tagline, contact])}
          initial={{ tagline: interview.tagline ?? "", ...contact }}
          onSave={updateHeader}
        />
      )}
    </ProfileSection>
  );
}

interface Header {
  tagline: string;
  email: string;
  location: string;
}

function HeaderForm({
  initial,
  onSave,
}: {
  initial: Header;
  onSave: (header: Header) => void;
}) {
  const { t } = useLanguage();
  const [header, setHeader] = useState(initial);
  const fields = [
    { key: "tagline", label: t("header.role"), type: "text" },
    { key: "email", label: t("header.email"), type: "email" },
    { key: "location", label: t("header.location"), type: "text" },
  ] as const;
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSave(header);
      }}
      className="border-t pt-4"
    >
      <p className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
        <DemoTag />
        {t("header.note")}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {fields.map(({ key, label, type }) => (
          <label key={key} className="block text-[13px] font-semibold">
            {label}
            <input
              type={type}
              value={header[key]}
              onChange={(event) =>
                setHeader({ ...header, [key]: event.target.value })
              }
              data-testid={`header-${key}`}
              className={inputClass}
            />
          </label>
        ))}
      </div>
      <button type="submit" data-testid="header-save" className={saveClass}>
        {t("header.save")}
      </button>
    </form>
  );
}
