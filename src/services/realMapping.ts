import {
  FACT_ORDER,
  emptyExtraSections,
  emptyFacts,
  type ConfirmedExperience,
  type ExtraSectionKind,
  type ExtraSections,
  type FactKey,
  type Facts,
  type Message,
  type SectionEntry,
} from "../types";
import type {
  CareerProfileItemResponse,
  CareerSessionDetailResponse,
} from "./apiTypes";

/**
 * Mapping between backend fact keys (snake_case, five work facts)
 * and the prototype Facts shape, and between backend section items
 * (category EDUCATION/TRAINING/LANGUAGE/SKILL, field key "entry")
 * and the client section entry lines. The summary still has no
 * endpoint and stays local in Real mode. The header name comes from
 * the profile displayName.
 */

const TO_API: Record<FactKey, string> = {
  employer: "employer",
  jobTitle: "job_title",
  startDate: "start_date",
  endDate: "end_date",
  responsibilities: "responsibilities",
};

const FROM_API: Record<string, FactKey> = Object.fromEntries(
  Object.entries(TO_API).map(([key, value]) => [value, key as FactKey]),
);

export function factsFromApi(apiFacts: Record<string, string>): Facts {
  const facts = emptyFacts();
  for (const [key, value] of Object.entries(apiFacts)) {
    const factKey = FROM_API[key];
    if (factKey && value) facts[factKey] = value;
  }
  return facts;
}

export function factsToApi(facts: Facts): Record<string, string> {
  const apiFacts: Record<string, string> = {};
  for (const key of FACT_ORDER) {
    if (facts[key]) apiFacts[TO_API[key]] = facts[key] as string;
  }
  return apiFacts;
}

function numericId(originProposalId: string): number {
  let hash = 0;
  for (const char of originProposalId) {
    hash = (hash * 31 + char.charCodeAt(0)) | 0;
  }
  return Math.abs(hash) || 1;
}

const SECTION_KIND_BY_CATEGORY: Record<string, ExtraSectionKind> = {
  EDUCATION: "education",
  TRAINING: "training",
  LANGUAGE: "languages",
  SKILL: "skills",
};

/** Confirmed section entries from profile items, in creation order. */
export function sectionEntriesFromProfile(
  items: CareerProfileItemResponse[],
): SectionEntry[] {
  const entries: SectionEntry[] = [];
  for (const item of items) {
    const kind = SECTION_KIND_BY_CATEGORY[item.category];
    if (kind && item.fieldKey === "entry") {
      entries.push({
        kind,
        entry: item.factValue,
        originProposalId: item.originProposalId,
      });
    }
  }
  return entries;
}

/** Section entry lines grouped by kind, for preview and PDF. */
export function sectionsFromEntries(entries: SectionEntry[]): ExtraSections {
  const sections = emptyExtraSections();
  for (const entry of entries) {
    sections[entry.kind].push(entry.entry);
  }
  return sections;
}

/** Groups confirmed work items into experiences by origin proposal. */
export function experiencesFromProfile(
  items: CareerProfileItemResponse[],
): ConfirmedExperience[] {
  const groups = new Map<string, CareerProfileItemResponse[]>();
  for (const item of items) {
    if (item.category !== "WORK_EXPERIENCE") continue;
    const group = groups.get(item.originProposalId) ?? [];
    group.push(item);
    groups.set(item.originProposalId, group);
  }
  return [...groups.entries()].map(([originProposalId, group]) => {
    const apiFacts = Object.fromEntries(
      group.map((item) => [item.fieldKey, item.factValue]),
    );
    const confirmedAt = Math.max(
      ...group.map((item) => Date.parse(item.createdAt) || 0),
    );
    return {
      ...factsFromApi(apiFacts),
      id: numericId(originProposalId),
      confirmedAt,
      source: "interview" as const,
      originProposalId,
    };
  });
}

/**
 * Chat messages from a session detail. Agent text is literal, exactly
 * as the backend sent it. A pending proposal becomes a proposal card.
 */
export function messagesFromSession(
  detail: CareerSessionDetailResponse,
  nextId: () => number,
): Message[] {
  const messages: Message[] = detail.messages.map((message) =>
    message.role === "USER"
      ? { id: nextId(), role: "user", kind: "text", text: message.content }
      : {
          id: nextId(),
          role: "coach",
          kind: "literal",
          text: message.content,
        },
  );
  if (detail.pendingProposal) {
    messages.push({
      id: nextId(),
      role: "coach",
      kind: "proposal",
      facts: factsFromApi(detail.pendingProposal.facts),
    });
  }
  return messages;
}
