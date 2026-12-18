import mongoose, { Schema } from "mongoose";

const problemSchema = new Schema({
  legacyId: { type: Number, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  activeRevision: { type: Number, default: null, index: true },
});

const revisionSchema = new Schema({
  legacyId: { type: Number, required: true },
  revision: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  examples: [{ _id: false, input: String, output: String, explanation: String }],
  constraints: [String],
  inputFormat: String,
  outputFormat: String,
  difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
  judge: { type: String, required: true },
  comparator: { type: String, required: true },
  starters: { type: Map, of: String },
});
revisionSchema.index({ legacyId: 1, revision: 1 }, { unique: true });

const fixtureSchema = new Schema({
  legacyId: { type: Number, required: true },
  revision: { type: Number, required: true },
  cases: [{
    _id: false,
    stdin: { type: String, default: "" },
    expectedOutput: { type: String, required: true },
  }],
});
fixtureSchema.index({ legacyId: 1, revision: 1 }, { unique: true });

export const Problem = mongoose.model("Problem", problemSchema);
export const ProblemRevision = mongoose.model("ProblemRevision", revisionSchema);
export const ProblemFixture = mongoose.model("ProblemFixture", fixtureSchema);
