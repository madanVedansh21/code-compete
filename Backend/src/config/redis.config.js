import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

let redisInstance = null;
let isLogged = false;

function createRedisInstance() {
  if (redisInstance) return redisInstance;

  redisInstance = new Redis({
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    username: process.env.REDIS_USERNAME || undefined,
    password: process.env.REDIS_PASSWORD || undefined,
    retryStrategy: (times) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    enableOfflineQueue: false,
  });

  // Only log once to avoid spam
  redisInstance.on("error", (err) => {
    if (!isLogged) {
      console.warn("⚠️  Redis connection error (non-critical):", err.message);
      console.warn(
        "    Features depending on Redis may not work, but server will continue",
      );
      isLogged = true;
    }
  });

  redisInstance.on("connect", () => {
    if (!isLogged) {
      console.log("✅ Redis connected successfully");
      isLogged = true;
    }
  });

  redisInstance.on("ready", () => {
    console.log("✅ Redis ready");
  });

  return redisInstance;
}

export const redis = createRedisInstance();
