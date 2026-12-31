import {
  responsibilityBullets,
  type ConfirmedExperience,
} from "../types";

/**
 * Mock resume generation for the prototype: builds a PDF entirely in the
 * browser from the confirmed experiences. In the real platform this is
 * replaced by the backend generation job, which owns the template and
 * stores the result as a resume version.
 *
 * Layout follows the spirit of the house template: name header with a
 * tagline, navy section heading, one block per experience with the role
 * and employer on the left, dates on the right, responsibilities as
 * bullets. Single column, no photo.
 */
export interface ResumePdfLabels {
  name: string;
  /** Role or focus line under the name, when imported. */
  tagline?: string | null;
  /** Demo only: contact line under the header. */
  contact?: string;
  /** Demo only: serif document font. */
  serif?: boolean;
  /** Extra sections in document order, already labeled. */
  sections?: { heading: string; entries: string[] }[];
  summaryHeading: string;
  /** Professional Summary text, composed or user-edited. */
  summary: string;
  experienceHeading: string;
  footer: string;
}

const NAVY: [number, number, number] = [30, 58, 95]; // #1e3a5f
const GRAY: [number, number, number] = [100, 116, 139];
const DARK: [number, number, number] = [30, 41, 59];
const MARGIN = 48;
const PAGE_BOTTOM = 790;

export async function generateResumePdf(
  experiences: ConfirmedExperience[],
  labels: ResumePdfLabels,
): Promise<Blob> {
  // Loaded on demand so jsPDF stays out of the initial bundle.
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - MARGIN * 2;
  let y = MARGIN + 14;

  const ensureSpace = (needed: number) => {
    if (y + needed > PAGE_BOTTOM) {
      doc.addPage();
      y = MARGIN;
    }
  };

  const font = labels.serif ? "times" : "helvetica";

  // Header: name in bold capitals, tagline from the most recent role.
  doc.setTextColor(...NAVY);
  doc.setFont(font, "bold");
  doc.setFontSize(22);
  doc.text(labels.name.toUpperCase(), MARGIN, y);
  y += 20;

  const tagline = labels.tagline ?? experiences[0]?.jobTitle;
  if (tagline) {
    doc.setFont(font, "normal");
    doc.setFontSize(11.5);
    doc.setTextColor(...GRAY);
    doc.text(tagline, MARGIN, y);
    y += 14;
  }
  if (labels.contact) {
    doc.setFont(font, "normal");
    doc.setFontSize(10);
    doc.setTextColor(...GRAY);
    doc.text(labels.contact, MARGIN, y);
    y += 14;
  }

  doc.setDrawColor(...NAVY);
  doc.setLineWidth(1.4);
  doc.line(MARGIN, y, pageWidth - MARGIN, y);
  y += 30;

  const sectionHeading = (text: string) => {
    ensureSpace(40);
    doc.setTextColor(...NAVY);
    doc.setFont(font, "bold");
    doc.setFontSize(13);
    doc.text(text.toUpperCase(), MARGIN, y);
    y += 10;
    doc.setLineWidth(0.6);
    doc.line(MARGIN, y, pageWidth - MARGIN, y);
    y += 22;
  };

  // Professional Summary, composed only from confirmed facts or
  // edited by the user, before the experience section.
  if (labels.summary) {
    sectionHeading(labels.summaryHeading);
    doc.setTextColor(...DARK);
    doc.setFont(font, "normal");
    doc.setFontSize(10.5);
    const lines = doc.splitTextToSize(labels.summary, contentWidth) as string[];
    ensureSpace(lines.length * 14 + 10);
    doc.text(lines, MARGIN, y);
    y += lines.length * 14 + 16;
  }

  // A sections-only resume omits the experience heading entirely
  // instead of showing an empty section.
  if (experiences.length > 0) sectionHeading(labels.experienceHeading);

  for (const experience of experiences) {
    ensureSpace(64);
    const heading = experience.jobTitle
      ? `${experience.jobTitle}, ${experience.employer ?? ""}`
      : (experience.employer ?? "");
    const dates = experience.startDate
      ? `${experience.startDate}${experience.endDate ? ` - ${experience.endDate}` : ""}`
      : "";

    doc.setTextColor(...DARK);
    doc.setFont(font, "bold");
    doc.setFontSize(11.5);
    const headingLines = doc.splitTextToSize(
      heading,
      dates ? contentWidth - 150 : contentWidth,
    ) as string[];
    doc.text(headingLines, MARGIN, y);
    if (dates) {
      doc.setFont(font, "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(...GRAY);
      doc.text(dates, pageWidth - MARGIN, y, { align: "right" });
    }
    y += 17 + (headingLines.length - 1) * 14;

    doc.setTextColor(...DARK);
    doc.setFont(font, "normal");
    doc.setFontSize(10.5);
    const bullets = experience.responsibilities
      ? responsibilityBullets(experience.responsibilities)
      : [];
    for (const bullet of bullets) {
      const lines = doc.splitTextToSize(bullet, contentWidth - 16) as string[];
      ensureSpace(lines.length * 14 + 4);
      doc.text("•", MARGIN + 2, y);
      doc.text(lines, MARGIN + 16, y);
      y += lines.length * 14 + 3;
    }
    y += 14;
  }

  // Education, training, languages, and skills sections, from the
  // confirmed profile evidence, after the experience section.
  for (const section of labels.sections ?? []) {
    if (section.entries.length === 0) continue;
    sectionHeading(section.heading);
    doc.setTextColor(...DARK);
    doc.setFont(font, "normal");
    doc.setFontSize(10.5);
    for (const entry of section.entries) {
      const lines = doc.splitTextToSize(entry, contentWidth - 16) as string[];
      ensureSpace(lines.length * 14 + 4);
      doc.text("•", MARGIN + 2, y);
      doc.text(lines, MARGIN + 16, y);
      y += lines.length * 14 + 3;
    }
    y += 14;
  }

  // Footer on the last page.
  doc.setFontSize(8.5);
  doc.setTextColor(...GRAY);
  doc.text(labels.footer, MARGIN, PAGE_BOTTOM + 22);

  return doc.output("blob");
}
