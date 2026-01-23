import { redis } from "../config/redis.config.js";

const QUEUE_KEY = "matchmaking:queue";

// Helper function to add timeout to Redis operations
function withTimeout(promise, timeoutMs = 5000) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Redis operation timeout")), timeoutMs),
    ),
  ]);
}

// add player to queue
export async function joinQueue(userId) {
  console.log(`  [Redis] Attempting to add ${userId} to queue...`);
  try {
    await withTimeout(redis.lpush(QUEUE_KEY, userId));
    console.log(`  [Redis] Successfully added ${userId} to queue`);
  } catch (error) {
    console.error(`  [Redis] Failed to add ${userId} to queue:`, error.message);
    throw error;
  }
}

// remove player from queue (if user cancels or closes)
export async function removeFromQueue(userId) {
  console.log(`  [Redis] Removing ${userId} from queue...`);
  try {
    await withTimeout(redis.lrem(QUEUE_KEY, 0, userId));
  } catch (error) {
    console.warn(`  [Redis] Failed to remove ${userId}:`, error.message);
  }
}

// pop two players for match
export async function popTwoPlayers() {
  console.log(`  [Redis] Attempting to pop two players...`);
  try {
    const p1 = await withTimeout(redis.rpop(QUEUE_KEY));
    if (!p1) {
      console.log(`  [Redis] No players in queue`);
      return null;
    }

    const p2 = await withTimeout(redis.rpop(QUEUE_KEY));
    if (!p2) {
      console.log(`  [Redis] Only 1 player in queue, pushing back`);
      // only 1 player available → push back
      await withTimeout(redis.rpush(QUEUE_KEY, p1));
      return null;
    }

    console.log(`  [Redis] Popped players: ${p1}, ${p2}`);
    return [p1, p2];
  } catch (error) {
    console.error(`  [Redis] Failed to pop players:`, error.message);
    return null;
  }
}
