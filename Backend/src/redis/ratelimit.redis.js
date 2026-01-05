import { redis } from "../config/redis.config.js";

// For Socket.IO handlers - returns result object
export async function checkRateLimit(userId, maxAttempts, windowSeconds) {
  const key = `ratelimit:submit:${userId}`;

  // Get current count
  const count = await redis.get(key);
  const currentCount = count ? parseInt(count) : 0;

  // Get TTL to tell user when they can retry
  const ttl = await redis.ttl(key);
  const resetIn = ttl > 0 ? ttl : windowSeconds;

  if (currentCount >= maxAttempts) {
    return {
      allowed: false,
      remaining: 0,
      resetIn,
    };
  }

  // Increment and set expiration
  await redis.incr(key);
  await redis.expire(key, windowSeconds);

  return {
    allowed: true,
    remaining: maxAttempts - (currentCount + 1),
    resetIn: windowSeconds,
  };
}

// For Express middleware - works with req, res, next
export const rateLimitMiddleware = async (req, res, next) => {
  const userId = req.user.id; // from auth middleware
  const matchId = req.params.matchId;

  const key = `ratelimit:submit:${matchId}:${userId}`;

  // Get current count or 0 if key doesn't exist
  const count = await redis.get(key);
  const currentCount = count ? parseInt(count) : 0;

  if (currentCount >= 3) {
    return res.status(429).json({
      error: "Too many submissions. Slow down.",
    });
  }

  // Increment and set expiration
  await redis.incr(key);
  await redis.expire(key, 30); // 30-second window

  next();
};
