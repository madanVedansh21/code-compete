import questions from "../data/questions.json" with { type: "json" };
import fixtures from "../data/testcases.json" with { type: "json" };
import { getStarterTemplates } from "./languages.js";

const contracts = {
  1: ["easy", "Array of space-separated integers on line 1. Target on line 2.", "Two space-separated, zero-based indices in either order.", "two-sum"],
  2: ["medium", "One linked list per line, as space-separated digits in reverse order.", "Space-separated digits in reverse order.", "tokens"],
  3: ["medium", "One line containing the string, possibly empty.", "One integer.", "integer"],
  4: ["hard", "One sorted, space-separated array per line. An empty line represents an empty array.", "One number.", "number"],
  5: ["medium", "One line of space-separated heights.", "One integer.", "integer"],
  6: ["medium", "One line of space-separated integers, possibly empty.", "A JSON array of distinct triplets. Order may vary.", "triplets"],
  7: ["medium", "One line of space-separated words. An empty line represents a single empty string.", "A JSON array of anagram groups. Group and word order may vary.", "groups"],
  8: ["medium", "Array of space-separated integers on line 1. k on line 2.", "A JSON array of k distinct integers, in any order.", "top-k"],
  9: ["medium", "One line of space-separated integers.", "A JSON array in input order.", "array"],
  10: ["medium", "Number of courses on line 1. Each following line holds one prerequisite pair.", "true or false.", "boolean"],
};

export function seedCatalog() {
  return questions.map((question) => {
    const { id: legacyId, title, description, examples, constraints } = question;
    const [difficulty, inputFormat, outputFormat, comparator] = contracts[legacyId];
    const cases = fixtures.find((fixture) => fixture.questionId === legacyId)?.testCases;
    if (!cases?.length) throw new Error(`Missing fixtures for problem ${legacyId}`);
    const judge = legacyId === 2 ? "add-two-numbers" : "program";
    return {
      problem: {
        legacyId,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, ""),
        title,
      },
      revision: {
        legacyId, revision: 1, title, description, examples, constraints,
        difficulty, inputFormat, outputFormat, comparator, judge,
        starters: getStarterTemplates(judge, inputFormat, outputFormat),
      },
      fixture: {
        legacyId, revision: 1,
        cases: cases.map(({ stdin, expectedOutput }) => ({ stdin, expectedOutput })),
      },
    };
  });
}
