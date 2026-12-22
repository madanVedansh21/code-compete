import assert from "node:assert/strict";
import { test } from "node:test";
import { Script } from "node:vm";
import { Problem, ProblemFixture, ProblemRevision } from "../src/models/problem.models.js";
import { loadDuelProblem, publicProblem, selectProblem } from "../src/problems/catalog.js";
import { matchesOutput } from "../src/problems/compare.js";
import { buildProgram } from "../src/problems/languages.js";
import { seedCatalog } from "../src/problems/seed-data.js";

const entries = seedCatalog();

test("seeds a stable catalog with comparable fixtures and four starters per problem", () => {
  assert.equal(entries.length, 10);
  assert.equal(entries.reduce((count, item) => count + item.fixture.cases.length, 0), 53);
  for (const { revision, fixture } of entries) {
    assert.deepEqual(Object.keys(revision.starters), ["cpp", "python", "javascript", "java"]);
    for (const sample of fixture.cases) {
      assert.ok(matchesOutput(revision.comparator, sample.expectedOutput, sample.expectedOutput, sample.stdin));
    }
  }
});

test("validates alternate answers without accepting invalid ones", () => {
  assert.ok(matchesOutput("two-sum", "1 0", "0 1", "2 7 11 15\n9"));
  assert.ok(!matchesOutput("two-sum", "0 0", "0 1", "2 7 11 15\n9"));
  assert.ok(matchesOutput("groups", '[["nat","tan"],["eat","ate"]]', '[["ate","eat"],["tan","nat"]]'));
  assert.ok(matchesOutput("triplets", "[[1,-1,0]]", "[[-1,0,1]]"));
  assert.ok(matchesOutput("top-k", "[2,3]", "[1,2]", "1 1 2 2 3 3\n2"));
  assert.ok(!matchesOutput("top-k", "[2,4]", "[1,2]", "1 1 2 2 3 3\n2"));
  assert.ok(!matchesOutput("array", "[2,1]", "[1,2]"));
});

test("uses the pinned revision and keeps fixtures and harness details out of arena data", async (t) => {
  const entry = entries.find(({ problem }) => problem.legacyId === 2);
  const pinned = { legacyId: 2, revision: 1 };
  t.mock.method(ProblemRevision, "findOne", (query) => {
    assert.deepEqual(query, pinned);
    return { lean: async () => entry.revision };
  });
  t.mock.method(ProblemFixture, "findOne", (query) => {
    assert.deepEqual(query, pinned);
    return { lean: async () => entry.fixture };
  });

  const problem = await loadDuelProblem({ problemId: 2, problemRevision: 1 });
  const selected = publicProblem(problem, ["python"]);
  assert.deepEqual(selected.languages.map(({ id }) => id), ["python"]);
  assert.equal(problem.cases.length, 5);
  assert.equal(Object.hasOwn(selected, "cases"), false);
  assert.equal(Object.hasOwn(selected, "judge"), false);
  assert.equal(Object.hasOwn(selected, "comparator"), false);
});

test("selects only published revisions with fixtures and filters enabled languages", async (t) => {
  const source = process.env.DUEL_PROBLEM_SOURCE;
  const enabled = process.env.DUEL_LANGUAGES;
  delete process.env.DUEL_PROBLEM_SOURCE;
  delete process.env.DUEL_LANGUAGES;
  t.after(() => {
    if (source === undefined) delete process.env.DUEL_PROBLEM_SOURCE;
    else process.env.DUEL_PROBLEM_SOURCE = source;
    if (enabled === undefined) delete process.env.DUEL_LANGUAGES;
    else process.env.DUEL_LANGUAGES = enabled;
  });

  const [first, second] = entries;
  t.mock.method(Problem, "find", () => ({
    select: () => ({ lean: async () => [{ legacyId: 1, activeRevision: 1 }, { legacyId: 2, activeRevision: 1 }] }),
  }));
  t.mock.method(ProblemRevision, "find", () => ({
    lean: async () => [first.revision, second.revision],
  }));
  t.mock.method(ProblemFixture, "find", () => ({
    select: () => ({ lean: async () => [{ legacyId: 2, revision: 1 }] }),
  }));

  const selected = await selectProblem();
  assert.equal(selected.legacyId, 2);
  assert.deepEqual(Object.keys(selected.starters), ["cpp", "python", "javascript", "java"]);

  process.env.DUEL_LANGUAGES = "cpp,python";
  assert.deepEqual(Object.keys((await selectProblem()).starters), ["cpp", "python"]);
});

test("generates syntactically valid JavaScript for the linked-list judge", () => {
  const problem = entries.find(({ problem }) => problem.legacyId === 2).revision;
  const program = buildProgram(problem.judge, "javascript", problem.starters.javascript);
  assert.doesNotThrow(() => new Script(program));
});
