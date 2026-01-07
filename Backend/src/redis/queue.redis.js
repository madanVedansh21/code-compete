import { redis } from "../config/redis.config.js";

const QUEUE_KEY = "matchmaking:queue";

// add player to queue
export async function joinQueue(userId) {
  await redis.lpush(QUEUE_KEY, userId);
}

// remove player from queue (if user cancels or closes)
export async function removeFromQueue(userId) {
  await redis.lrem(QUEUE_KEY, 0, userId);
}

// pop two players for match
export async function popTwoPlayers() {
  const p1 = await redis.rpop(QUEUE_KEY);
  if (!p1) return null;

  const p2 = await redis.rpop(QUEUE_KEY);
  if (!p2) {
    // only 1 player available → push back
    await redis.rpush(QUEUE_KEY, p1);
    return null;
  }

  return [p1, p2];
}
