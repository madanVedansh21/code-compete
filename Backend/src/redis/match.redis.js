import { redis } from "../config/redis.config.js";
import { randomUUID } from "crypto";

export async function createMatch(p1, p2) {
  const matchId = randomUUID(); // unique match id

  const matchKey = `match:${matchId}`;

  // Create match state
  const matchData = {
    matchId,
    p1,
    p2,
    status: "pending",
    startedAt: Date.now(),
    problemId: 2, // for testing purposes taking hardcoded value
    problemTitle: "Add Two Numbers", // will be assigned later
  };

  // Save to Redis as JSON
  await redis.set(matchKey, JSON.stringify(matchData));

  return matchData;
}

export async function getMatch(matchId) {
  const data = await redis.get(`match:${matchId}`);
  return data ? JSON.parse(data) : null;
}

export async function updateMatch(matchId, updates) {
  const matchKey = `match:${matchId}`;
  const current = await getMatch(matchId);

  const updated = { ...current, ...updates }; // this merges the existing data with the updates object provided by the caller

  await redis.set(matchKey, JSON.stringify(updated));

  return updated;
}

export async function deleteMatch(matchId) {
  await redis.del(`match:${matchId}`);
}
