import { randomUUID } from "node:crypto";
import { redis } from "../config/redis.config.js";

const DUEL_TTL_SECONDS = 7200;
const CREATE_DUEL = `
  if redis.call("EXISTS", KEYS[2], KEYS[3]) > 0 then return 0 end
  redis.call("SET", KEYS[1], ARGV[1], "EX", ARGV[3])
  redis.call("SET", KEYS[2], ARGV[2], "EX", ARGV[3])
  redis.call("SET", KEYS[3], ARGV[2], "EX", ARGV[3])
  return 1
`;

const DELETE_DUEL = `
  redis.call("DEL", KEYS[1])
  for i = 2, #KEYS do
    if redis.call("GET", KEYS[i]) == ARGV[1] then
      redis.call("DEL", KEYS[i])
    end
  end
`;

export async function createMatch(p1, p2, problem) {
  if (p1 === p2) return null;
  const matchId = randomUUID();
  const duel = {
    matchId,
    p1,
    p2,
    status: "pending",
    startedAt: Date.now(),
    problemId: problem.legacyId,
    problemRevision: problem.revision,
    problemTitle: problem.title,
    allowedLanguages: Object.keys(problem.starters),
  };

  const created = await redis.eval(
    CREATE_DUEL, 3, `match:${matchId}`, `active-duel:${p1}`, `active-duel:${p2}`,
    JSON.stringify(duel), matchId, DUEL_TTL_SECONDS,
  );
  return created ? duel : null;
}

export async function getMatch(matchId) {
  const data = await redis.get(`match:${matchId}`);
  return data ? JSON.parse(data) : null;
}

export async function getActiveMatch(userId) {
  const matchId = await redis.get(`active-duel:${userId}`);
  return matchId ? getMatch(matchId) : null;
}

export async function deleteMatch({ matchId, p1, p2 }) {
  await redis.eval(
    DELETE_DUEL, 3, `match:${matchId}`, `active-duel:${p1}`, `active-duel:${p2}`, matchId,
  );
}
