import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

let redisInstance = null;
let isLogged = false;

function createRedisInstance() {
  if (redisInstance) return redisInstance;

  const redisConfig = {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    username: process.env.REDIS_USERNAME || undefined,
    password: process.env.REDIS_PASSWORD || undefined,
    retryStrategy: (times) => {
      if (times > 3) return null; // Stop retrying after 3 attempts
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3, // Retry operations up to 3 times
    enableReadyCheck: true,
    lazyConnect: false,
    connectTimeout: 10000, // 10 seconds to establish connection
    commandTimeout: 5000, // 5 seconds for commands to complete
    keepAlive: 30000, // Keep connection alive
  };

  // // Enable TLS for Redis Cloud (non-standard ports indicate cloud hosting)
  // const port = parseInt(process.env.REDIS_PORT || "18160", 10);
  // if (port !== 18160) {
  //   console.log(` Enabling TLS for Redis on port ${port}`);
  //   redisConfig.tls = {
  //     rejectUnauthorized: false,
  //   };
  // }

  redisInstance = new Redis(redisConfig);

  // Only log once to avoid spam
  redisInstance.on("error", (err) => {
    console.error("⚠️  Redis connection error:", err.message);
    console.error("    Full error:", err);
  });

  redisInstance.on("connect", () => {
    console.log("✅ Redis connected successfully");
  });

  redisInstance.on("ready", () => {
    console.log("✅ Redis ready to accept commands");
  });

  redisInstance.on("close", () => {
    console.warn("⚠️  Redis connection closed");
  });

  redisInstance.on("reconnecting", () => {
    console.log("🔄 Redis reconnecting...");
  });

  redisInstance.on("ready", () => {
    console.log("✅ Redis ready");
  });

  return redisInstance;
}

export const redis = createRedisInstance();
