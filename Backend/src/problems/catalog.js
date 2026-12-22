import { Problem, ProblemFixture, ProblemRevision } from "../models/problem.models.js";
import { languages } from "./languages.js";
import { seedCatalog } from "./seed-data.js";

const legacy = seedCatalog().find(({ problem }) => problem.legacyId === 2);

function withEnabledLanguages(problem) {
  const enabled = (process.env.DUEL_LANGUAGES || Object.keys(languages).join(",")).split(",").map((entry) => entry.trim());
  const starters = Object.fromEntries(Object.entries(problem.starters).filter(
    ([id]) => enabled.includes(id) && Object.hasOwn(languages, id),
  ));
  return { ...problem, starters };
}

function legacyProblem() {
  return { ...legacy.revision, revision: null, starters: { cpp: legacy.revision.starters.cpp } };
}

export async function selectProblem() {
  if (process.env.DUEL_PROBLEM_SOURCE === "legacy") return legacyProblem();

  const eligible = await Problem.find({ activeRevision: { $type: "number" } })
    .select("legacyId activeRevision").lean();
  if (!eligible.length) throw new Error("No duel problems are currently published");

  const selectors = eligible.map(({ legacyId, activeRevision }) => ({
    legacyId, revision: activeRevision,
  }));
  const [revisions, fixtures] = await Promise.all([
    ProblemRevision.find({ $or: selectors }).lean(),
    ProblemFixture.find({ $or: selectors, "cases.0": { $exists: true } })
      .select("legacyId revision").lean(),
  ]);
  const fixtureKeys = new Set(fixtures.map(({ legacyId, revision }) => `${legacyId}:${revision}`));
  const ready = revisions.map(withEnabledLanguages).filter(({ legacyId, revision, starters }) =>
    Object.keys(starters).length > 0 && fixtureKeys.has(`${legacyId}:${revision}`),
  );
  if (!ready.length) throw new Error("No duel problems are currently published");
  return ready[Math.floor(Math.random() * ready.length)];
}

export async function loadDuelProblem(duel) {
  if (duel.problemRevision == null && duel.problemId === legacy.problem.legacyId) {
    return { ...legacyProblem(), cases: legacy.fixture.cases };
  }
  const selector = { legacyId: duel.problemId, revision: duel.problemRevision };
  const [problem, fixture] = await Promise.all([
    ProblemRevision.findOne(selector).lean(),
    ProblemFixture.findOne(selector).lean(),
  ]);
  if (!problem || !fixture?.cases.length) throw new Error("The duel problem revision is missing");
  return { ...problem, cases: fixture.cases };
}

export function publicProblem(problem, allowedLanguages = Object.keys(problem.starters)) {
  const { legacyId: id, title, description, constraints, examples, inputFormat, outputFormat } = problem;

  return {
    id, title, description, constraints, examples, inputFormat, outputFormat,
    boilerplate: allowedLanguages.includes("cpp") ? { cpp: problem.starters.cpp } : undefined,
    languages: allowedLanguages.filter((language) => Object.hasOwn(problem.starters, language))
      .map((language) => ({
        id: language,
        label: languages[language].label,
        editor: languages[language].editor,
        starter: problem.starters[language],
      })),
  };
}
