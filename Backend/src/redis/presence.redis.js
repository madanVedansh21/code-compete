import { redis } from "../config/redis.config.js";

export async function setPresence(userId) {
  try {
    // TTL = 10 seconds
    await redis.set(`presence:${userId}`, "online", "EX", 10);
  } catch (error) {
    console.warn("setPresence failed (Redis unavailable):", error.message);
  }
}

export async function isUserPresent(userId) {
  try {
    const val = await redis.get(`presence:${userId}`);
    return val === "online";
  } catch (error) {
    console.warn("isUserPresent failed (Redis unavailable):", error.message);
    return false;
  }
}

export async function removePresence(userId) {
  try {
    await redis.del(`presence:${userId}`);
  } catch (error) {
    console.warn("removePresence failed (Redis unavailable):", error.message);
  }
}
