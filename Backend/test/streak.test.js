import assert from "node:assert/strict";
import { test } from "node:test";
import { currentStreak, recordSolve } from "../src/utils/streak.utils.js";

test("credits at most one solve per UTC day and expires after a missed day", () => {
  const streak = { currentStreak: 0, longestStreak: 0 };
  recordSolve(streak, new Date("2026-12-01T23:59:00Z"));
  recordSolve(streak, new Date("2026-12-02T00:01:00Z"));
  recordSolve(streak, new Date("2026-12-02T23:59:00Z"));
  assert.equal(currentStreak(streak, new Date("2026-12-03")), 2);
  assert.equal(currentStreak(streak, new Date("2026-12-04")), 0);
  recordSolve(streak, new Date("2026-12-04"));
  assert.equal(streak.currentStreak, 1);
  assert.equal(streak.longestStreak, 2);
});
