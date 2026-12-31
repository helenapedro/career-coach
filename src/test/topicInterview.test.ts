import { expect, it } from "vitest";
import {
  composeDatedEntry,
  parseDatedEntry,
  parseEntryList,
  topicSample,
} from "../services/topicInterview";
import { firstJobSample, parseImport } from "../services/resumeParser";
import { sectionEntryCount } from "../types";

it.each([
  [
    "Nursing degree, University of Porto, 2018-2021",
    "Nursing degree",
    "University of Porto",
    "2018-2021",
  ],
  [
    "Food safety course at City College (2023)",
    "Food safety course",
    "City College",
    "2023",
  ],
  [
    "Curso de Cozinha na Escola de Braga, 2020 - presente",
    "Curso de Cozinha",
    "Escola de Braga",
    "2020 - presente",
  ],
  ["Licenciatura em Enfermagem", "Licenciatura em Enfermagem", "", ""],
])(
  "splits %s and leaves missing parts empty",
  (answer, title, institution, dates) => {
    expect(parseDatedEntry(answer)).toEqual({ title, institution, dates });
  },
);

it("saves only the parts that were filled in", () => {
  expect(
    composeDatedEntry({ title: " Diploma ", institution: "", dates: "2021" }),
  ).toBe("Diploma, 2021");
});

it("splits lists, keeps brackets together, and drops repeats", () => {
  expect(
    parseEntryList(
      "English (fluent, C1), Spanish; english (fluent, c1)\nFrench.",
    ),
  ).toEqual(["English (fluent, C1)", "Spanish", "French"]);
});

it.each(["en", "pt"] as const)("reads its own samples in %s", (language) => {
  const read = parseDatedEntry(topicSample("education", language));
  expect(Object.values(read).every(Boolean)).toBe(true);
  const sample = parseImport(firstJobSample(language), language);
  expect(sample.name).toBe("Sofia Mendes");
  expect(sample.experiences).toEqual([]);
  expect(sectionEntryCount(sample.sections)).toBe(6);
});
