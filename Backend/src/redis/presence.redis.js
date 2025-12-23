import { redis } from "../config/redis.config.js";

export async function setPresence(userId) {
  // TTL = 10 seconds
  await redis.set(`presence:${userId}`, "online", "EX", 10);
}

export async function isUserPresent(userId) {
  const val = await redis.get(`presence:${userId}`);
  return val === "online";
}

export async function removePresence(userId) {
  await redis.del(`presence:${userId}`);
}
