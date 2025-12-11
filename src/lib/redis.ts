import Redis from "ioredis";

import { env } from "@/config/environment";
import { logger } from "@/lib/logger";

export const redis = new Redis(env.REDIS_URL, {
  enableReadyCheck: true,
  connectTimeout: env.REDIS_CONNECT_TIMEOUT,
  maxRetriesPerRequest: env.REDIS_MAX_RETRIES,
  retryStrategy: (times) => Math.min(times * 200, 2000),
  tls: env.REDIS_TLS ? {} : undefined,
  keyPrefix: env.REDIS_KEY_PREFIX,
});

redis.on("ready", () => logger.info("Redis ready"));
redis.on("error", (err) => logger.error({ err }, "Redis error"));
redis.on("reconnecting", () => logger.warn("Redis reconnecting"));
redis.on("end", () => logger.info("Redis connection closed"));

