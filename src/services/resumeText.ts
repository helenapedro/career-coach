import { responsibilityBullets, type ConfirmedExperience } from "../types";
import type { ResumePdfLabels } from "./resumePdf";

/** The demo resume as plain text, with the same content as its PDF. */
export function resumeAsText(
  experiences: ConfirmedExperience[],
  labels: ResumePdfLabels,
): string {
  const header = [
    labels.name,
    labels.tagline ?? experiences[0]?.jobTitle,
    labels.contact,
  ];
  const block = (heading: string, lines: string[]) =>
    [heading.toUpperCase(), ...lines].join("\n");
  const blocks = [header.filter(Boolean).join("\n")];
  if (labels.summary)
    blocks.push(block(labels.summaryHeading, [labels.summary]));
  if (experiences.length > 0) {
    const jobs = experiences.map((experience) =>
      [
        [experience.jobTitle, experience.employer].filter(Boolean).join(", "),
        [experience.startDate, experience.endDate].filter(Boolean).join(" - "),
        ...responsibilityBullets(experience.responsibilities ?? "").map(
          (bullet) => `- ${bullet}`,
        ),
      ]
        .filter(Boolean)
        .join("\n"),
    );
    blocks.push(block(labels.experienceHeading, [jobs.join("\n\n")]));
  }
  for (const section of labels.sections ?? []) {
    if (section.entries.length > 0)
      blocks.push(
        block(
          section.heading,
          section.entries.map((entry) => `- ${entry}`),
        ),
      );
  }
  return `${blocks.join("\n\n")}\n`;
}
