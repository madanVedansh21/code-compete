import "dotenv/config";
import { isDeepStrictEqual } from "node:util";
import mongoose from "mongoose";
import { Problem, ProblemFixture, ProblemRevision } from "../models/problem.models.js";
import { matchesOutput } from "./compare.js";
import { seedCatalog } from "./seed-data.js";

function sameFields(document, values) {
  return Object.entries(values).every(([key, value]) => isDeepStrictEqual(document[key], value));
}

async function inspect(entry, session = null) {
  const { problem, revision, fixture } = entry;
  const key = { legacyId: revision.legacyId, revision: revision.revision };
  const identities = await Problem.find({
    $or: [{ legacyId: problem.legacyId }, { slug: problem.slug }],
  }).session(session).lean();
  const savedRevision = await ProblemRevision.findOne(key).session(session).lean();
  const savedFixture = await ProblemFixture.findOne(key).session(session).lean();
  const identity = identities[0];
  const conflict = identities.length > 1
    || (identity && !sameFields(identity, problem))
    || (savedRevision && !sameFields(savedRevision, revision))
    || (savedFixture && !sameFields(savedFixture, fixture));
  return { identity, savedRevision, savedFixture, conflict };
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  if (args.some((arg) => arg !== "--apply" && !/^--publish=\d+(,\d+)*$/.test(arg))) {
    throw new Error("Usage: node src/problems/import.js [--apply] [--publish=2,1]");
  }
  const publish = args.find((arg) => arg.startsWith("--publish="));
  const publishIds = new Set(publish?.slice("--publish=".length).split(",").map(Number) ?? []);
  const entries = seedCatalog();
  for (const id of publishIds) {
    if (!entries.some(({ problem }) => problem.legacyId === id)) throw new Error(`Unknown problem ID: ${id}`);
  }
  for (const { revision, fixture } of entries) {
    for (const test of fixture.cases) {
      if (!matchesOutput(revision.comparator, test.expectedOutput, test.expectedOutput, test.stdin)) {
        throw new Error(`Invalid expected output for problem ${revision.legacyId}`);
      }
    }
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME,
    serverSelectionTimeoutMS: 8000,
    autoCreate: apply,
    autoIndex: apply,
  });
  if (apply) await Promise.all([Problem.init(), ProblemFixture.init(), ProblemRevision.init()]);
  const plan = [];
  for (const entry of entries) {
    const current = await inspect(entry);
    plan.push({
      id: entry.problem.legacyId,
      title: entry.problem.title,
      status: current.conflict ? "conflict"
        : current.identity && current.savedRevision && current.savedFixture ? "unchanged" : "insert",
      publish: publishIds.has(entry.problem.legacyId),
      fixtures: entry.fixture.cases.length,
    });
  }
  console.table(plan);
  if (plan.some(({ status }) => status === "conflict")) {
    throw new Error("Resolve catalog conflicts before applying the import");
  }
  if (!apply) return;

  for (const entry of entries) {
    await mongoose.connection.transaction(async (session) => {
      const current = await inspect(entry, session);
      const { problem, revision, fixture } = entry;
      if (current.conflict) throw new Error(`Catalog conflict for ${problem.legacyId}`);
      if (!current.identity) await new Problem(problem).save({ session });
      if (!current.savedRevision) await new ProblemRevision(revision).save({ session });
      if (!current.savedFixture) await new ProblemFixture(fixture).save({ session });
      if (publishIds.has(problem.legacyId)) {
        await Problem.updateOne(
          { legacyId: problem.legacyId, activeRevision: null },
          { $set: { activeRevision: revision.revision } },
          { session },
        );
      }
    });
  }
  console.log("Catalog import complete.");
}

try {
  await main();
} catch (error) {
  console.error("Catalog import failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
