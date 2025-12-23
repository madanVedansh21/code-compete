// for to test the connection with Redis server
import { redis } from "./config/redis.config.js";

async function testRedis() {
  try {
    console.log("Testing Redis connection...");

    const res = await redis.ping();
    console.log("Redis PING response:", res);
  } catch (err) {
    console.error("Redis error:", err);
  } finally {
    redis.disconnect();
  }
}

testRedis();
