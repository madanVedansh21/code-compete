import assert from "node:assert/strict";
import { test } from "node:test";
import { completeMatch } from "../src/controllers/match.controllers.js";
import Match from "../src/models/matches.models.js";
import User from "../src/models/user.models.js";

const duel = {
  matchId: "duel-test",
  p1: "507f1f77bcf86cd799439011",
  p2: "507f1f77bcf86cd799439012",
  problemTitle: "Add Two Numbers",
};

function mockTransaction(t, { alreadyCompleted = false } = {}) {
  const session = {};
  const savedPlayers = [];
  const savedMatches = [];
  const players = [duel.p1, duel.p2].map((_id) => ({
    _id,
    rating: 800,
    streakDetails: { currentStreak: 0, longestStreak: 0 },
    async save(options) {
      assert.equal(options.session, session);
      savedPlayers.push(this);
    },
  }));

  t.mock.method(Match.db, "transaction", (callback) => callback(session));
  t.mock.method(Match, "exists", (filter) => ({
    async session(actualSession) {
      assert.equal(actualSession, session);
      assert.deepEqual(filter, { duelId: duel.matchId });
      return alreadyCompleted;
    },
  }));
  t.mock.method(User, "findById", (id) => ({
    async session(actualSession) {
      assert.equal(actualSession, session);
      return players.find((player) => player._id === id);
    },
  }));
  t.mock.method(Match.prototype, "save", async function (options) {
    assert.equal(options.session, session);
    savedMatches.push(this);
  });

  return { players, savedPlayers, savedMatches };
}

test("stores Elo and the problem title with the result and credits the solver", async (t) => {
  const { players, savedPlayers, savedMatches } = mockTransaction(t);
  const result = await completeMatch(duel, duel.p1, "completed");

  assert.deepEqual(result.ratingChanges, { p1Change: 16, p2Change: -16 });
  assert.equal(savedPlayers.length, 2);
  assert.equal(savedMatches[0].problemTitle, duel.problemTitle);
  assert.equal(players[0].streakDetails.currentStreak, 1);
  assert.equal(players[1].streakDetails.currentStreak, 0);
});

test("awards Elo for a forfeit without crediting a solve", async (t) => {
  const { players } = mockTransaction(t);
  const result = await completeMatch(duel, duel.p2, "forfeit");

  assert.deepEqual(result.ratingChanges, { p1Change: -16, p2Change: 16 });
  assert.ok(players.every((player) => player.streakDetails.currentStreak === 0));
});

test("skips an already recorded duel and rejects an unrelated winner", async (t) => {
  const { savedPlayers, savedMatches } = mockTransaction(t, { alreadyCompleted: true });
  assert.equal(await completeMatch(duel, duel.p1, "completed"), null);
  await assert.rejects(completeMatch(duel, "other-user", "completed"), /Invalid duel result/);
  assert.equal(savedPlayers.length, 0);
  assert.equal(savedMatches.length, 0);
});
